const crypto = require('crypto');
const express = require('express');

const router = express.Router();

function makeState() {
  return crypto.randomBytes(32).toString('hex');
}

function isExpectedState(expected, received) {
  if (typeof expected !== 'string' || typeof received !== 'string') {
    return false;
  }

  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);

  return expectedBytes.length === receivedBytes.length &&
    crypto.timingSafeEqual(expectedBytes, receivedBytes);
}

function credentialsAreSet(names) {
  return names.every(function (name) {
    return Boolean(process.env[name]);
  });
}

function makeGoogleLoginUrl(state) {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', process.env.GOOGLE_CALLBACK_URL);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  return url.toString();
}

function makeGitHubLoginUrl(state) {
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID);
  url.searchParams.set('redirect_uri', process.env.GITHUB_CALLBACK_URL);
  url.searchParams.set('scope', 'read:user');
  url.searchParams.set('state', state);
  return url.toString();
}

async function readJson(response, provider) {
  const result = await response.json();

  if (!response.ok || result.error) {
    throw new Error(provider + ' did not complete sign-in.');
  }

  return result;
}

function saveUserInSession(req, user) {
  return new Promise(function (resolve, reject) {
    // Replace the pre-login session ID to prevent session fixation.
    req.session.regenerate(function (error) {
      if (error) {
        return reject(error);
      }

      req.session.user = user;
      req.session.save(function (saveError) {
        if (saveError) {
          return reject(saveError);
        }

        resolve();
      });
    });
  });
}

router.get('/google', function (req, res) {
  const required = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_CALLBACK_URL'];

  if (!credentialsAreSet(required)) {
    return res.status(503).send('Google sign-in is not configured yet.');
  }

  const state = makeState();
  req.session.googleOAuthState = state;
  res.redirect(makeGoogleLoginUrl(state));
});

router.get('/google/callback', async function (req, res) {
  const receivedState = req.query.state;
  const expectedState = req.session.googleOAuthState;
  delete req.session.googleOAuthState;

  if (!isExpectedState(expectedState, receivedState)) {
    return res.status(400).send('Google sign-in could not be verified. Please try again.');
  }

  if (req.query.error || typeof req.query.code !== 'string') {
    return res.redirect('/?signin=cancelled');
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: req.query.code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL,
        grant_type: 'authorization_code'
      })
    });
    const tokens = await readJson(tokenResponse, 'Google');

    if (!tokens.access_token) {
      throw new Error('Google did not return an access token.');
    }

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: 'Bearer ' + tokens.access_token }
    });
    const profile = await readJson(profileResponse, 'Google');

    if (!profile.sub) {
      throw new Error('Google did not return an account ID.');
    }

    await saveUserInSession(req, {
      provider: 'Google',
      providerId: String(profile.sub),
      displayName: profile.name || profile.email || 'Google user',
      username: profile.email || ''
    });

    res.redirect('/items');
  } catch (error) {
    console.error('Google sign-in failed:', error.message);
    res.status(401).send('Google sign-in failed. Please try again.');
  }
});

router.get('/github', function (req, res) {
  const required = ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GITHUB_CALLBACK_URL'];

  if (!credentialsAreSet(required)) {
    return res.status(503).send('GitHub sign-in is not configured yet.');
  }

  const state = makeState();
  req.session.githubOAuthState = state;
  res.redirect(makeGitHubLoginUrl(state));
});

router.get('/github/callback', async function (req, res) {
  const receivedState = req.query.state;
  const expectedState = req.session.githubOAuthState;
  delete req.session.githubOAuthState;

  if (!isExpectedState(expectedState, receivedState)) {
    return res.status(400).send('GitHub sign-in could not be verified. Please try again.');
  }

  if (req.query.error || typeof req.query.code !== 'string') {
    return res.redirect('/?signin=cancelled');
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        code: req.query.code,
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        redirect_uri: process.env.GITHUB_CALLBACK_URL
      })
    });
    const tokens = await readJson(tokenResponse, 'GitHub');

    if (!tokens.access_token) {
      throw new Error('GitHub did not return an access token.');
    }

    const profileResponse = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + tokens.access_token,
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });
    const profile = await readJson(profileResponse, 'GitHub');

    if (!profile.id) {
      throw new Error('GitHub did not return an account ID.');
    }

    await saveUserInSession(req, {
      provider: 'GitHub',
      providerId: String(profile.id),
      displayName: profile.name || profile.login || 'GitHub user',
      username: profile.login || ''
    });

    res.redirect('/items');
  } catch (error) {
    console.error('GitHub sign-in failed:', error.message);
    res.status(401).send('GitHub sign-in failed. Please try again.');
  }
});

router.post('/logout', function (req, res) {
  req.session.destroy(function (error) {
    if (error) {
      return res.status(500).send('Unable to sign out. Please try again.');
    }

    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;

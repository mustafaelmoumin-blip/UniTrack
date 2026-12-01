const express = require('express');
const router = express.Router();

// Display the splash page and explain sign-in status when needed.
router.get('/', function (req, res) {
  let message = null;

  if (req.query.signin === 'required') {
    message = 'Sign in with Google or GitHub to add, edit, or delete study items.';
  } else if (req.query.signin === 'cancelled') {
    message = 'Sign-in was cancelled. You can still view the planner.';
  }

  res.render('index', { title: 'UniTrack', message: message });
});

module.exports = router;

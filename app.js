const express = require('express');
const path = require('path');
const session = require('express-session');
const indexRouter = require('./routes/index');
const itemsRouter = require('./routes/items');
const authRouter = require('./routes/auth');

const app = express();
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error('Add SESSION_SECRET to the environment before starting UniTrack.');
}

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.set('trust proxy', 1);

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.SESSION_COOKIE_SECURE === 'true',
    maxAge: 60 * 60 * 1000
  }
}));

// Make the signed-in user available to all EJS pages.
app.use(function (req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use('/auth', authRouter);
app.use('/', indexRouter);
app.use('/items', itemsRouter);

module.exports = app;

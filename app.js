const express = require('express');
const path = require('path');
const indexRouter = require('./routes/index');
const itemsRouter = require('./routes/items');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/items', itemsRouter);

module.exports = app;

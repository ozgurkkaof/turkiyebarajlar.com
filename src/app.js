'use strict';

const express = require('express');
const path = require('path');

const webRoutes = require('./routes/web');
const apiRoutes = require('./routes/api');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', webRoutes);
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Sayfa Bulunamadı' });
});

module.exports = app;

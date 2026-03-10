'use strict';

const express = require('express');
const router = express.Router();
const dams = require('../data/dams');
const articles = require('../data/articles');

router.get('/dams', (req, res) => {
  res.json({ success: true, data: dams });
});

router.get('/dams/:id', (req, res) => {
  const dam = dams.find((d) => d.id === req.params.id);
  if (!dam) {
    return res.status(404).json({ success: false, message: 'Baraj bulunamadı' });
  }
  res.json({ success: true, data: dam });
});

router.get('/articles', (req, res) => {
  const sorted = [...articles].sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json({ success: true, data: sorted });
});

router.get('/articles/:slug', (req, res) => {
  const article = articles.find((a) => a.slug === req.params.slug);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Yazı bulunamadı' });
  }
  res.json({ success: true, data: article });
});

module.exports = router;

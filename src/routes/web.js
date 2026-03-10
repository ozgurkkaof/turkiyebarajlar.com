'use strict';

const express = require('express');
const router = express.Router();
const dams = require('../data/dams');
const articles = require('../data/articles');

router.get('/', (req, res) => {
  const topDams = [...dams]
    .sort((a, b) => b.capacity - a.capacity)
    .slice(0, 5);
  const latestArticles = [...articles]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  res.render('index', {
    title: 'Türkiye Barajları – Su Seviyeleri ve Haberler',
    dams: topDams,
    articles: latestArticles,
  });
});

router.get('/barajlar', (req, res) => {
  const sortedDams = [...dams].sort((a, b) => b.capacity - a.capacity);
  res.render('dams', {
    title: 'Türkiye Barajları',
    dams: sortedDams,
  });
});

router.get('/barajlar/:id', (req, res) => {
  const dam = dams.find((d) => d.id === req.params.id);
  if (!dam) {
    return res.status(404).render('404', { title: 'Sayfa Bulunamadı' });
  }
  const relatedArticles = articles.filter((a) => a.damId === dam.id);
  res.render('dam-detail', { title: `${dam.name} – Türkiye Barajları`, dam, relatedArticles });
});

router.get('/yazilar', (req, res) => {
  const sortedArticles = [...articles].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  res.render('articles', {
    title: 'Yazılar – Türkiye Barajları',
    articles: sortedArticles,
  });
});

router.get('/yazilar/:slug', (req, res) => {
  const article = articles.find((a) => a.slug === req.params.slug);
  if (!article) {
    return res.status(404).render('404', { title: 'Sayfa Bulunamadı' });
  }
  const relatedDam = article.damId ? dams.find((d) => d.id === article.damId) : null;
  res.render('article-detail', {
    title: `${article.title} – Türkiye Barajları`,
    article,
    relatedDam,
  });
});

module.exports = router;

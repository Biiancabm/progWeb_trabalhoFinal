const express = require('express');
const favoritesStore = require('../services/favoritesStore');

const router = express.Router();

function jsonError(res, err, message) {
  console.error(err.message);
  return res.status(err.statusCode || 500).json({
    success: false,
    erro: err.statusCode ? err.message : message
  });
}

router.get('/', async (req, res) => {
  try {
    const favoritos = await favoritesStore.listFavorites();
    return res.render('favorites', { favoritos });
  } catch (err) {
    console.error(err.message);
    return res.render('favorites', { favoritos: [], erro: 'Erro ao carregar favoritos.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const favorito = await favoritesStore.addFavorite(req.body);
    return res.status(201).json({ success: true, favorito });
  } catch (err) {
    return jsonError(res, err, 'Erro ao salvar favorito.');
  }
});

async function removeFavorite(req, res) {
  try {
    await favoritesStore.removeFavorite(req.params.id);

    if (req.method === 'POST') {
      return res.redirect('/favoritos');
    }

    return res.json({ success: true });
  } catch (err) {
    return jsonError(res, err, 'Erro ao remover favorito.');
  }
}

router.delete('/:id', removeFavorite);
router.post('/remover/:id', removeFavorite);

module.exports = router;

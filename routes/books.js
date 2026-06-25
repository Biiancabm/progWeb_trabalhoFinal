const express = require('express');
const axios = require('axios');
const favoritesStore = require('../services/favoritesStore');

const router = express.Router();
const API_KEY = process.env.GOOGLE_BOOKS_API_KEY;
const BOOKS_API = 'https://www.googleapis.com/books/v1/volumes';
const SEARCH_PREFIX = {
  intitle: 'intitle',
  inauthor: 'inauthor',
  isbn: 'isbn'
};

function cleanHtml(text = '') {
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function getIsbn(info) {
  const identifiers = info.industryIdentifiers || [];
  return (identifiers.find(item => item.type === 'ISBN_13') || identifiers[0])?.identifier || '';
}

function formatBook(item) {
  const info = item.volumeInfo || {};
  const sale = item.saleInfo || {};

  return {
    googleId: item.id,
    titulo: info.title || 'Sem título',
    autores: info.authors || [],
    descricao: cleanHtml(info.description),
    capa: info.imageLinks?.thumbnail?.replace('http://', 'https://') || '',
    paginas: info.pageCount || null,
    editora: info.publisher || '',
    dataPublicacao: info.publishedDate || '',
    isbn: getIsbn(info),
    categorias: info.categories || [],
    linkCompra: sale.buyLink || info.infoLink || '',
    previewLink: info.previewLink || '',
    mediaRating: info.averageRating || null,
    ratingsCount: info.ratingsCount || 0
  };
}

async function getFavoriteIds() {
  try {
    return await favoritesStore.listFavoriteIds();
  } catch (_) {
    return [];
  }
}

async function searchBooks(query, tipo) {
  const prefix = SEARCH_PREFIX[tipo] || SEARCH_PREFIX.intitle;
  const { data } = await axios.get(BOOKS_API, {
    params: {
      q: `${prefix}:${query}`,
      key: API_KEY,
      maxResults: 20,
      langRestrict: 'pt'
    },
    timeout: 8000
  });

  return (data.items || []).map(formatBook);
}

router.get('/', async (req, res) => {
  const query = req.query.q?.trim() || '';
  const tipo = req.query.tipo || 'intitle';
  const favIds = await getFavoriteIds();

  if (!query) {
    return res.render('index', {
      livros: [],
      query,
      tipo,
      erro: null,
      semResultados: false,
      favIds
    });
  }

  try {
    const livros = await searchBooks(query, tipo);
    return res.render('index', {
      livros,
      query,
      tipo,
      erro: null,
      semResultados: livros.length === 0,
      favIds
    });
  } catch (err) {
    console.error(err.message);
    return res.render('index', {
      livros: [],
      query,
      tipo,
      erro: 'Erro ao buscar livros. Tente novamente.',
      semResultados: false,
      favIds
    });
  }
});

router.get('/livro/:id', async (req, res) => {
  try {
    const { data } = await axios.get(`${BOOKS_API}/${req.params.id}`, {
      params: { key: API_KEY },
      timeout: 8000
    });

    const livro = formatBook(data);
    const isFavorito = await favoritesStore.isFavorite(livro.googleId);
    return res.render('detail', { livro, isFavorito: Boolean(isFavorito) });
  } catch (err) {
    console.error(err.message);
    return res.redirect('/');
  }
});

module.exports = router;

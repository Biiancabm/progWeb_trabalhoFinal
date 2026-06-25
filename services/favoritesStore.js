const mongoose = require('mongoose');
const Favorite = require('../models/Favorite');

function databaseError(message = 'Banco de dados indisponível.') {
  const err = new Error(message);
  err.statusCode = 503;
  return err;
}

async function waitForDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState !== 2) throw databaseError();

  try {
    await mongoose.connection.asPromise();
  } catch (_) {
    throw databaseError('Erro ao conectar com o banco de dados.');
  }
}

async function ensureMongoDatabase() {
  await waitForDatabase();
  await Favorite.createCollection();
  await Favorite.syncIndexes();
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function textList(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map(text).filter(Boolean);
  return [];
}

function normalizeBook(book = {}) {
  const paginas = Number.parseInt(book.paginas, 10);

  return {
    googleId: text(book.googleId),
    titulo: text(book.titulo) || 'Sem título',
    autores: textList(book.autores),
    descricao: text(book.descricao),
    capa: text(book.capa),
    paginas: Number.isFinite(paginas) ? paginas : null,
    editora: text(book.editora),
    dataPublicacao: text(book.dataPublicacao),
    isbn: text(book.isbn),
    categorias: textList(book.categorias),
    linkCompra: text(book.linkCompra)
  };
}

async function listFavorites() {
  await waitForDatabase();
  return Favorite.find().sort({ adicionadoEm: -1 }).lean();
}

async function listFavoriteIds() {
  await waitForDatabase();
  const favorites = await Favorite.find({}, 'googleId').lean();
  return favorites.map(favorite => favorite.googleId);
}

async function isFavorite(googleId) {
  await waitForDatabase();
  return Boolean(await Favorite.exists({ googleId: text(googleId) }));
}

async function addFavorite(book) {
  await waitForDatabase();

  const favorite = normalizeBook(book);
  if (!favorite.googleId) {
    const err = new Error('Livro sem identificador do Google Books.');
    err.statusCode = 400;
    throw err;
  }

  return Favorite.findOneAndUpdate(
    { googleId: favorite.googleId },
    { $set: favorite },
    { upsert: true, new: true, runValidators: true }
  ).lean();
}

async function removeFavorite(googleId) {
  await waitForDatabase();
  const result = await Favorite.findOneAndDelete({ googleId: text(googleId) }).lean();
  return Boolean(result);
}

module.exports = {
  addFavorite,
  ensureMongoDatabase,
  isFavorite,
  listFavoriteIds,
  listFavorites,
  removeFavorite
};

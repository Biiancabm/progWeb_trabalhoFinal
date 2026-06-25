const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const booksRouter = require('./routes/books');
const favoritesRouter = require('./routes/favorites');
const favoritesStore = require('./services/favoritesStore');

const app = express();

mongoose.set('bufferCommands', false);
mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'books',
  serverSelectionTimeoutMS: 5000
})
  .then(async () => {
    await favoritesStore.ensureMongoDatabase();
    console.log('MongoDB Atlas conectado em books.favorites');
  })
  .catch(err => console.error('❌ Erro ao conectar MongoDB:', err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', booksRouter);
app.use('/favoritos', favoritesRouter);

app.use((req, res) => {
  res.status(404).render('404');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});

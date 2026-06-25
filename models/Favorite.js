const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    googleId: { type: String, required: true, unique: true },
    titulo: { type: String, required: true },
    autores: { type: [String], default: [] },
    descricao: { type: String, default: '' },
    capa: { type: String, default: '' },
    paginas: { type: Number, default: null },
    editora: { type: String, default: '' },
    dataPublicacao: { type: String, default: '' },
    isbn: { type: String, default: '' },
    categorias: { type: [String], default: [] },
    linkCompra: { type: String, default: '' },
    adicionadoEm: { type: Date, default: Date.now }
  },
  { collection: 'favorites' }
);

module.exports = mongoose.model('Favorite', favoriteSchema);

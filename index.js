require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();

// Middleware para interpretar JSON
app.use(express.json());

// Conectando ao MongoDB Atlas
mongoose.connect(
  `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST}/${process.env.DB_NAME}?retryWrites=true&w=majority`
)
.then(() => console.log(' Conectado ao MongoDB'))
.catch(err => console.error(' Erro ao conectar no MongoDB:', err));

// Definindo o modelo (schema) de Livro
const livroSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  autor: { type: String, required: true },
  editora: { type: String, required: true },
  ano: { type: Number, required: true },
  preco: { type: Number, required: true }
});

const Livro = mongoose.model('Livro', livroSchema);

// 🔹 CRUD DE LIVROS 🔹

// CREATE — Criar novo livro
app.post('/livros', async (req, res) => {
  try {
    const novoLivro = new Livro(req.body);
    await novoLivro.save();
    res.status(201).json(novoLivro);
  } catch (error) {
    res.status(400).json({ erro: 'Erro ao criar livro', detalhe: error.message });
  }
});

// READ — Listar todos os livros
app.get('/livros', async (req, res) => {
  try {
    const livros = await Livro.find();
    res.json(livros);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao listar livros' });
  }
});

// READ — Buscar livro por ID
app.get('/livros/:id', async (req, res) => {
  try {
    const livro = await Livro.findById(req.params.id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json(livro);
  } catch (error) {
    res.status(400).json({ erro: 'ID inválido' });
  }
});

// UPDATE — Atualizar livro por ID
app.put('/livros/:id', async (req, res) => {
  try {
    const livroAtualizado = await Livro.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!livroAtualizado) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json(livroAtualizado);
  } catch (error) {
    res.status(400).json({ erro: 'Erro ao atualizar livro' });
  }
});

// DELETE — Remover livro por ID
app.delete('/livros/:id', async (req, res) => {
  try {
    const livroRemovido = await Livro.findByIdAndDelete(req.params.id);
    if (!livroRemovido) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json({ mensagem: 'Livro removido com sucesso' });
  } catch (error) {
    res.status(400).json({ erro: 'Erro ao remover livro' });
  }
});

// Iniciando o servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(` Servidor rodando na porta ${PORT}`));

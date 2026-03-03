const express = require('express');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

//Middlewares
app.use(cors());
app.use(express.json());

//servir font estatico
app.use(express.static(path.join(__dirname, 'public')));

//conexion con la db
const MONGO_URI = 'mongodb://127.0.0.1:27017/biblio';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Conectado a MongoDB'))
  .catch((err) => {
    console.error('error al conectar a mongodb', err);
    process.exit(1);
  });

// esquema y modelo de MongoDB
const libroSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  autor: { type: String, required: true },
  anio: { type: Number, required: true },
  genero: { type: String },
  disponible: { type: Boolean, default: true },
});

const Libro = mongoose.model('Libro', libroSchema);

//rutas API (usando MongoDB)
app.get('/api/libros', async (req, res) => {
  try {
    const libros = await Libro.find().sort({ _id: 1 });
    res.json(libros);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener libros' });
  }
});

app.post('/api/libros', async (req, res) => {
  try {
    const nuevoLibro = new Libro(req.body);
    const guardado = await nuevoLibro.save();
    res.status(201).json(guardado);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Error al crear libro' });
  }
});

app.put('/api/libros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const actualizado = await Libro.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!actualizado) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }
    res.json(actualizado);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Error al actualizar libro' });
  }
});

app.delete('/api/libros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await Libro.findByIdAndDelete(id);
    if (!eliminado) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }
    res.json(eliminado);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Error al eliminar libro' });
  }
});

  app.listen(PORT, () => {
    console.log(`servidor escuchando en el puerto http://localhost:${PORT}`);
  });
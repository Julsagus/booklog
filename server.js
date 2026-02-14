// Importar dependencias
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

// Inicializar app
const app = express();

// Configuración
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// Definir el esquema del Libro
const libroSchema = new mongoose.Schema({
  titulo: { 
    type: String, 
    required: [true, 'El título es obligatorio'],
    trim: true 
  },
  autor: { 
    type: String, 
    required: [true, 'El autor es obligatorio'],
    trim: true 
  },
  opinion: { 
    type: String, 
    required: [true, 'La opinión es obligatoria'],
    trim: true 
  },
  puntuacion: { 
    type: Number, 
    required: true,
    min: 1,
    max: 5 
  },
  fecha: { 
    type: Date, 
    default: Date.now 
  }
});

// Crear el modelo
const Libro = mongoose.model('Libro', libroSchema);

// RUTAS

// Ruta principal - Formulario para añadir libro
app.get('/', (req, res) => {
  res.render('index', { 
    titulo: 'Añadir Nuevo Libro',
    error: null,
    libro: null
  });
});

// Ruta para guardar el libro (POST)
app.post('/api/libros', async (req, res) => {
  try {
    const { titulo, autor, opinion, puntuacion } = req.body;
    
    // Validaciones básicas
    if (!titulo || !autor || !opinion || !puntuacion) {
      return res.render('index', { 
        titulo: 'Añadir Nuevo Libro',
        error: 'Todos los campos son obligatorios',
        libro: req.body
      });
    }

    // Crear nuevo libro
    const nuevoLibro = new Libro({
      titulo,
      autor,
      opinion,
      puntuacion: parseInt(puntuacion)
    });

    // Guardar en MongoDB
    await nuevoLibro.save();
    
    // Redirigir a la lista de libros
    res.redirect('/libros');
    
  } catch (error) {
    console.error('Error al guardar:', error);
    res.render('index', { 
      titulo: 'Añadir Nuevo Libro',
      error: 'Error al guardar el libro. Intenta de nuevo.',
      libro: req.body
    });
  }
});

// Ruta para ver todos los libros
app.get('/libros', async (req, res) => {
  try {
    // Buscar todos los libros, ordenados por fecha descendente
    const libros = await Libro.find().sort({ fecha: -1 });
    
    res.render('libros', { 
      titulo: 'Mis Libros Leídos',
      libros: libros,
      mensaje: libros.length === 0 ? 'Aún no has registrado ningún libro 📚' : null
    });
    
  } catch (error) {
    console.error('Error al obtener libros:', error);
    res.status(500).send('Error al cargar los libros');
  }
});

// Ruta para ver un libro específico (extra - opcional)
app.get('/libros/:id', async (req, res) => {
  try {
    const libro = await Libro.findById(req.params.id);
    if (!libro) {
      return res.status(404).send('Libro no encontrado');
    }
    res.render('detalle', { libro });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).send('Error al cargar el libro');
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
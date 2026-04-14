const express = require('express');
const path = require('path');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const productsRoutes = require('./routes/products.routes');

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow local frontend dev servers (Angular/Vite) on any localhost port.
      if (
        !origin ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error('Origen no permitido por CORS'));
    },
  })
);
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.status(200).json({
    data: {
      message: 'API de productos activa',
    },
  });
});

app.use('/', authRoutes);
app.use('/productos', productsRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Ruta no encontrada',
    },
  });
});

module.exports = app;

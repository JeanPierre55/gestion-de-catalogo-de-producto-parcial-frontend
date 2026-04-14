const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { error } = require('../utils/response');

const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ext || '.jpg';
    cb(null, 'product-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + safeExt);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!file.mimetype || !file.mimetype.startsWith('image/')) {
    return cb(new Error('Solo se permiten imagenes'));
  }

  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const uploadProductImage = (req, res, next) => {
  const handler = upload.single('foto');

  handler(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return error(res, 400, 'VALIDATION_ERROR', 'La imagen no puede superar 5MB');
    }

    return error(res, 400, 'VALIDATION_ERROR', err.message || 'Error al subir imagen');
  });
};

module.exports = {
  uploadProductImage,
};

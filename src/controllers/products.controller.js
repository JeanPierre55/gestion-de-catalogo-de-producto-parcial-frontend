const fs = require('fs');
const path = require('path');
const productsStore = require('../data/products');
const { success, error } = require('../utils/response');
const { validateProduct } = require('../utils/validateProduct');

const uploadsDir = path.join(__dirname, '..', 'uploads');

const parsePositiveNumber = (value) => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);

    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  return value;
};

const buildImageUrl = (req, file) => {
  if (!file) {
    return undefined;
  }

  return req.protocol + '://' + req.get('host') + '/uploads/' + file.filename;
};

const removeImageByFilename = (filename) => {
  if (!filename) {
    return;
  }

  const imagePath = path.join(uploadsDir, filename);

  if (fs.existsSync(imagePath)) {
    fs.unlinkSync(imagePath);
  }
};

const getProductInput = (req) => {
  const body = req.body || {};

  return {
    nombre: body.nombre,
    descripcion: body.descripcion,
    subcategoria: body.subcategoria,
    precio: parsePositiveNumber(body.precio),
    precioxcantidad: parsePositiveNumber(body.precioxcantidad),
    estado: body.estado,
    fotoUrl: buildImageUrl(req, req.file) || body.fotoUrl,
  };
};

const listProducts = (req, res) => {
  const { subcategoria, estado, nombre, page, limit } = req.query;

  let filtered = [...productsStore.products];

  if (subcategoria) {
    const value = String(subcategoria).toLowerCase();
    filtered = filtered.filter(
      (item) => item.subcategoria.toLowerCase() === value
    );
  }

  if (estado) {
    const value = String(estado).toLowerCase();
    filtered = filtered.filter((item) => item.estado.toLowerCase() === value);
  }

  if (nombre) {
    const value = String(nombre).toLowerCase();
    filtered = filtered.filter((item) =>
      item.nombre.toLowerCase().includes(value)
    );
  }

  const parsedPage = Number.parseInt(page, 10);
  const parsedLimit = Number.parseInt(limit, 10);
  const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const currentLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10;

  const total = filtered.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / currentLimit);
  const start = (currentPage - 1) * currentLimit;
  const paginated = filtered.slice(start, start + currentLimit);

  return success(res, 200, paginated, {
    pagination: {
      page: currentPage,
      limit: currentLimit,
      total,
      totalPages,
    },
  });
};

const getProduct = (req, res) => {
  const id = Number(req.params.id);
  const product = productsStore.products.find((item) => item.id === id);

  if (!product) {
    return error(
      res,
      404,
      'PRODUCT_NOT_FOUND',
      'No se encontro el producto con id ' + id
    );
  }

  return success(res, 200, product);
};

const createNewProduct = (req, res) => {
  const payloadInput = getProductInput(req);
  const details = validateProduct(payloadInput);

  if (details.length > 0) {
    if (req.file) {
      removeImageByFilename(req.file.filename);
    }

    return error(res, 400, 'VALIDATION_ERROR', 'Datos de producto invalidos', {
      details,
    });
  }

  const payload = {
    id: productsStore.nextId,
    nombre: payloadInput.nombre.trim(),
    descripcion: payloadInput.descripcion.trim(),
    subcategoria: payloadInput.subcategoria.trim(),
    precio: payloadInput.precio,
    precioxcantidad: payloadInput.precioxcantidad,
    estado: payloadInput.estado,
    fotoUrl: payloadInput.fotoUrl || null,
    fotoFilename: req.file ? req.file.filename : null,
  };

  productsStore.products.push(payload);
  productsStore.nextId += 1;

  return success(res, 201, payload);
};

const editProduct = (req, res) => {
  const id = Number(req.params.id);
  const index = productsStore.products.findIndex((item) => item.id === id);

  if (index === -1) {
    if (req.file) {
      removeImageByFilename(req.file.filename);
    }

    return error(
      res,
      404,
      'PRODUCT_NOT_FOUND',
      'No se encontro el producto con id ' + id
    );
  }

  const previous = productsStore.products[index];
  const payloadInput = getProductInput(req);
  const details = validateProduct(payloadInput);

  if (details.length > 0) {
    if (req.file) {
      removeImageByFilename(req.file.filename);
    }

    return error(res, 400, 'VALIDATION_ERROR', 'Datos de producto invalidos', {
      details,
    });
  }

  if (req.file && previous.fotoFilename) {
    removeImageByFilename(previous.fotoFilename);
  }

  productsStore.products[index] = {
    id,
    nombre: payloadInput.nombre.trim(),
    descripcion: payloadInput.descripcion.trim(),
    subcategoria: payloadInput.subcategoria.trim(),
    precio: payloadInput.precio,
    precioxcantidad: payloadInput.precioxcantidad,
    estado: payloadInput.estado,
    fotoUrl: payloadInput.fotoUrl || previous.fotoUrl || null,
    fotoFilename: req.file ? req.file.filename : previous.fotoFilename || null,
  };

  return success(res, 200, productsStore.products[index]);
};

const removeProduct = (req, res) => {
  const id = Number(req.params.id);
  const index = productsStore.products.findIndex((item) => item.id === id);

  if (index === -1) {
    return error(
      res,
      404,
      'PRODUCT_NOT_FOUND',
      'No se encontro el producto con id ' + id
    );
  }

  if (productsStore.products[index].fotoFilename) {
    removeImageByFilename(productsStore.products[index].fotoFilename);
  }

  productsStore.products.splice(index, 1);

  return success(res, 200, {
    message: 'Producto eliminado exitosamente',
  });
};

module.exports = {
  listProducts,
  getProduct,
  createNewProduct,
  editProduct,
  removeProduct,
};

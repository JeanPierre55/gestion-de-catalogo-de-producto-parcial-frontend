const validateProduct = (product) => {
  const details = [];

  if (!product || typeof product !== 'object') {
    return [
      {
        field: 'product',
        message: 'Producto invalido',
      },
    ];
  }

  const {
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado,
    fotoUrl,
  } = product;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    details.push({ field: 'nombre', message: 'nombre es requerido' });
  }

  if (!descripcion || typeof descripcion !== 'string' || !descripcion.trim()) {
    details.push({ field: 'descripcion', message: 'descripcion es requerida' });
  }

  if (!subcategoria || typeof subcategoria !== 'string' || !subcategoria.trim()) {
    details.push({ field: 'subcategoria', message: 'subcategoria es requerida' });
  }

  if (typeof precio !== 'number' || Number.isNaN(precio) || precio <= 0) {
    details.push({
      field: 'precio',
      message: 'precio debe ser un numero positivo',
    });
  }

  if (
    typeof precioxcantidad !== 'number' ||
    Number.isNaN(precioxcantidad) ||
    precioxcantidad <= 0
  ) {
    details.push({
      field: 'precioxcantidad',
      message: 'precioxcantidad debe ser un numero positivo',
    });
  }

  if (estado !== 'activo' && estado !== 'inactivo') {
    details.push({
      field: 'estado',
      message: 'estado solo puede ser "activo" o "inactivo"',
    });
  }

  if (
    fotoUrl !== undefined &&
    (typeof fotoUrl !== 'string' || !fotoUrl.trim())
  ) {
    details.push({
      field: 'fotoUrl',
      message: 'fotoUrl debe ser texto valido cuando se envia',
    });
  }

  return details;
};

module.exports = {
  validateProduct,
};

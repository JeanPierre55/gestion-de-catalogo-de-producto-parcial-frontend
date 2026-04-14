const express = require('express');
const {
  listProducts,
  getProduct,
  createNewProduct,
  editProduct,
  removeProduct,
} = require('../controllers/products.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { uploadProductImage } = require('../middlewares/upload.middleware');

const router = express.Router();

router.use(authenticateToken);

router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', uploadProductImage, createNewProduct);
router.put('/:id', uploadProductImage, editProduct);
router.delete('/:id', removeProduct);

module.exports = router;

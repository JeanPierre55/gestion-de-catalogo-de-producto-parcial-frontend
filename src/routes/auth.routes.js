const express = require('express');
const { login } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/auth', login);
router.post('/auth/login', login);
router.post('/login', login);

module.exports = router;

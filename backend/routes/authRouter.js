const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/me', authController.getMe);
router.post('/login', authController.postLogin);
router.post('/logout', authController.postLogout);
router.post('/signup', authController.postSignUp);

module.exports = router;

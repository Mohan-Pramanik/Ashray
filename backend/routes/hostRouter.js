const express = require('express');
const hostController = require('../controllers/hostController');
const { requireAuth, requireHost } = require('../middleware/auth');
const { homeUpload } = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth, requireHost);

router.get('/homes', hostController.getHostHomes);
router.post('/homes', homeUpload, hostController.postAddHome);
router.put('/homes/:homeId', homeUpload, hostController.putEditHome);
router.delete('/homes/:homeId', hostController.deleteHome);

module.exports = router;

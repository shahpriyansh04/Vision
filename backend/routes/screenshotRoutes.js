const express = require('express');
const router = express.Router();
const { captureYouTubeScreenshot, explainFrame } = require('../controllers/screenshotController');

// Screenshot routes
router.post('/youtube', captureYouTubeScreenshot);
router.post('/explain', explainFrame);

module.exports = router;

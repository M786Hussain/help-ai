const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAIInsights,
  getRequestSuggestions,
  chatWithAI,
} = require('../controllers/aiController');

router.get('/insights', protect, getAIInsights);
router.post('/suggest', protect, getRequestSuggestions);
router.post('/chat', protect, chatWithAI);

module.exports = router;
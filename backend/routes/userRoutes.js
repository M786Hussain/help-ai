const express = require('express');
const router = express.Router();
const { getLeaderboard, getProfile, updateProfile, getStats } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/leaderboard', getLeaderboard);
router.get('/stats', getStats);
router.get('/:id', getProfile);
router.put('/profile/update', protect, updateProfile);

module.exports = router;
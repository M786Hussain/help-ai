const express = require('express');
const router = express.Router();
const { createRequest, getRequests, getRequestById, offerHelp, solveRequest } = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.get('/', getRequests);
router.get('/:id', getRequestById);
router.post('/', protect, createRequest);
router.put('/:id/help', protect, offerHelp);
router.put('/:id/solve', protect, solveRequest);

module.exports = router;
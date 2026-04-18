const Request = require('../models/Request');
const Notification = require('../models/Notification');
const User = require('../models/User');

const createRequest = async (req, res) => {
  try {
    const { title, description, category, urgency, tags } = req.body;
    const request = await Request.create({
      title, description, category, urgency,
      tags: tags || [],
      author: req.user._id,
    });
    await request.populate('author', 'name email trustScore');
    // Notify others
    const users = await User.find({ _id: { $ne: req.user._id } });
    const notifications = users.map(u => ({
      user: u._id,
      message: `New request: "${title}" posted in ${category}`,
      type: 'new_request',
      relatedRequest: request._id,
    }));
    await Notification.insertMany(notifications);
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRequests = async (req, res) => {
  try {
    const { category, urgency, status } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (urgency && urgency !== 'all') filter.urgency = urgency;
    if (status) filter.status = status;
    const requests = await Request.find(filter)
      .populate('author', 'name email trustScore badges')
      .populate('helpers', 'name email')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('author', 'name email trustScore badges')
      .populate('helpers', 'name email trustScore');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const offerHelp = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Not found' });
    if (!request.helpers.includes(req.user._id)) {
      request.helpers.push(req.user._id);
      if (request.status === 'open') request.status = 'in_progress';
      await request.save();
      await User.findByIdAndUpdate(req.user._id, { $inc: { helpingCount: 1 } });
      await Notification.create({
        user: request.author,
        message: `${req.user.name} offered to help with "${request.title}"`,
        type: 'help_offer',
        relatedRequest: request._id,
      });
    }
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const solveRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Not found' });
    if (request.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    request.status = 'solved';
    await request.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { solvedCount: 1, trustScore: 10 } });
    // Award helpers trust
    for (const helperId of request.helpers) {
      await User.findByIdAndUpdate(helperId, { $inc: { trustScore: 5, solvedCount: 1 } });
      await Notification.create({
        user: helperId,
        message: `Request "${request.title}" has been marked as solved! +5 trust score`,
        type: 'request_solved',
        relatedRequest: request._id,
      });
    }
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRequest, getRequests, getRequestById, offerHelp, solveRequest };
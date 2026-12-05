const router = require('express').Router();
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth, requireAdmin);

router.get('/stats', async (req, res) => {
  const [users, conversations, msgStats, byCategory, topUsers] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Conversation.aggregate([
      { $unwind: '$messages' },
      {
        $group: {
          _id: null,
          messages: { $sum: 1 },
          replies: { $sum: { $cond: [{ $eq: ['$messages.role', 'assistant'] }, 1, 0] } },
          up: { $sum: { $cond: [{ $eq: ['$messages.rating', 1] }, 1, 0] } },
          down: { $sum: { $cond: [{ $eq: ['$messages.rating', -1] }, 1, 0] } },
          avgMs: { $avg: '$messages.responseMs' },
        },
      },
    ]),
    Conversation.aggregate([{ $group: { _id: '$category', chats: { $sum: 1 } } }]),
    Conversation.aggregate([
      { $group: { _id: '$user', chats: { $sum: 1 }, messages: { $sum: { $size: '$messages' } } } },
      { $sort: { messages: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
      { $project: { chats: 1, messages: 1, email: { $arrayElemAt: ['$u.email', 0] } } },
    ]),
  ]);
  res.json({ users, conversations, ...(msgStats[0] || {}), byCategory, topUsers });
});

module.exports = router;

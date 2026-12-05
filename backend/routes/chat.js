const router = require('express').Router();
const Conversation = require('../models/Conversation');
const { requireAuth } = require('../middleware/auth');
const { publicBots, isBot } = require('../config/bots');

router.use(requireAuth);

router.get('/bots', (req, res) => res.json({ bots: publicBots() }));

router.get('/conversations', async (req, res) => {
  const list = await Conversation.find({ user: req.user._id })
    .select('title category bot updatedAt')
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean();
  res.json({ conversations: list });
});

router.post('/conversations', async (req, res) => {
  const c = await Conversation.create({
    user: req.user._id,
    bot: isBot(req.body.bot) ? req.body.bot : 'general',
  });
  res.status(201).json({ conversation: c });
});

router.get('/conversations/:id', async (req, res) => {
  const c = await Conversation.findOne({ _id: req.params.id, user: req.user._id });
  if (!c) return res.status(404).json({ error: 'Chat not found' });
  res.json({ conversation: c });
});

router.patch('/conversations/:id', async (req, res) => {
  const update = {};
  if (['casual', 'professional', 'creative'].includes(req.body.category)) update.category = req.body.category;
  const c = await Conversation.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, update, { new: true });
  if (!c) return res.status(404).json({ error: 'Chat not found' });
  res.json({ conversation: c });
});

router.delete('/conversations/:id', async (req, res) => {
  await Conversation.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ ok: true });
});

router.post('/conversations/:id/messages/:messageId/rate', async (req, res) => {
  const rating = [-1, 0, 1].includes(req.body.rating) ? req.body.rating : 0;
  const c = await Conversation.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, 'messages._id': req.params.messageId },
    { $set: { 'messages.$.rating': rating } },
    { new: true }
  );
  if (!c) return res.status(404).json({ error: 'Message not found' });
  res.json({ ok: true });
});

module.exports = router;

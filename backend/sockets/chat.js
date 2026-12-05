const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { streamReply } = require('../services/ai');

module.exports = (io) => {
  // Authenticate every socket with the same JWT used by the REST API
  io.use(async (socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      const user = await User.findById(id);
      if (!user) throw new Error('no user');
      socket.user = user;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    let lastSent = 0;

    socket.on('chat:send', async ({ conversationId, text } = {}, ack = () => { }) => {
      // Simple per-socket rate limit: one message every 1.5 seconds
      if (Date.now() - lastSent < 1500) return ack({ error: 'Slow down a little' });
      lastSent = Date.now();

      text = typeof text === 'string' ? text.trim().slice(0, 4000) : '';
      if (!text) return ack({ error: 'Message is empty' });

      try {
        const convo = await Conversation.findOne({ _id: conversationId, user: socket.user._id });
        if (!convo) return ack({ error: 'Chat not found' });

        convo.messages.push({ role: 'user', content: text });
        if (convo.title === 'New chat') convo.title = text.slice(0, 40);
        await convo.save();
        ack({ ok: true, title: convo.title });

        const started = Date.now();
        const reply = await streamReply({
          history: convo.messages.slice(-12),
          category: convo.category,
          bot: convo.bot,
          botName: socket.user.botName,
          onChunk: (chunk) => socket.emit('chat:chunk', { conversationId, chunk }),
        });

        convo.messages.push({
          role: 'assistant',
          content: reply || '(no reply)',
          responseMs: Date.now() - started,
        });
        await convo.save();
        socket.emit('chat:done', { conversationId, message: convo.messages[convo.messages.length - 1] });
      } catch (err) {
        console.error('chat:send failed', err.status, JSON.stringify(err.error), err.message);
        socket.emit('chat:error', {
          conversationId,
          error: err.name === 'AbortError' ? 'The AI took too long. Try again.' : 'Could not get a reply. Try again.',
        });
      }
    });
  });
};

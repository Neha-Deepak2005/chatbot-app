require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const origin = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(helmet());
app.use(cors({ origin }));
app.use(express.json({ limit: '50kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, max: 120 }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, max: 30 }));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/admin', require('./routes/admin'));

// TEMPORARY: remove after debugging
app.get('/debug-ai', async (req, res) => {
  try {
    const r = await fetch(process.env.OPENAI_BASE_URL + 'chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.OPENAI_API_KEY },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, messages: [{ role: 'user', content: 'Say hi' }] }),
    });
    res.type('text').send(r.status + '\n' + (await r.text()));
  } catch (e) {
    res.type('text').send('fetch failed: ' + e.message);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const io = new Server(server, { cors: { origin } });
require('./sockets/chat')(io);

connectDB()
  .then(() => server.listen(process.env.PORT || 5000, () => console.log('API on port ' + (process.env.PORT || 5000))))
  .catch((e) => { console.error('Database connection failed:', e.message); process.exit(1); });

const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');

const publicUser = (u) => ({
  id: u._id, email: u.email, role: u.role, botName: u.botName, theme: u.theme,
});

const validEmail = (e) => typeof e === 'string' && /^\S+@\S+\.\S+$/.test(e);

router.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email' });
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ error: 'Password needs at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ error: 'That email already has an account' });
  const user = await User.create({
    email, password: await bcrypt.hash(password, 10), loginCount: 1, lastLoginAt: new Date(),
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = validEmail(email) && (await User.findOne({ email: email.toLowerCase() }));
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: 'Wrong email or password' });
  user.loginCount += 1;
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/settings', requireAuth, async (req, res) => {
  const { botName, theme } = req.body;
  if (typeof botName === 'string' && botName.trim()) req.user.botName = botName.trim().slice(0, 20);
  if (['light', 'dark'].includes(theme)) req.user.theme = theme;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

module.exports = router;

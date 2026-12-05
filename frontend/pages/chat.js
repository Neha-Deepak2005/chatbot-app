import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { api, getToken, setToken } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import Sidebar from '../components/Sidebar';
import MessageBubble from '../components/MessageBubble';
import SettingsModal from '../components/SettingsModal';
import BotPicker from '../components/BotPicker';

export default function Chat() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [convo, setConvo] = useState(null);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(null); // text of the reply being written
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [bots, setBots] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeId = useRef(null);
  const bottom = useRef(null);

  const loadList = useCallback(async () => {
    const { conversations } = await api('/api/chat/conversations');
    setConversations(conversations);
    return conversations;
  }, []);

  const openChat = useCallback(async (id) => {
    const { conversation } = await api('/api/chat/conversations/' + id);
    activeId.current = id;
    setConvo(conversation);
    setStreaming(null);
    setError('');
    setMenuOpen(false);
  }, []);

  const newChat = useCallback(async (bot = 'general') => {
    setShowPicker(false);
    const { conversation } = await api('/api/chat/conversations', { method: 'POST', body: { bot } });
    await loadList();
    await openChat(conversation._id);
  }, [loadList, openChat]);

  // Start-up: check login, load chats, connect the socket
  useEffect(() => {
    if (!getToken()) return void router.replace('/login');
    (async () => {
      try {
        const { user } = await api('/api/auth/me');
        setUser(user);
        setBots((await api('/api/chat/bots')).bots);
        const list = await loadList();
        list.length ? await openChat(list[0]._id) : await newChat();
      } catch (e) {
        if (e.status === 401) { setToken(null); router.replace('/login'); }
      }
    })();

    const socket = connectSocket();
    socket.on('chat:chunk', ({ conversationId, chunk }) => {
      if (conversationId === activeId.current) setStreaming((s) => (s || '') + chunk);
    });
    socket.on('chat:done', ({ conversationId, message }) => {
      if (conversationId !== activeId.current) return;
      setStreaming(null);
      setConvo((c) => ({ ...c, messages: [...c.messages, message] }));
      loadList();
    });
    socket.on('chat:error', ({ conversationId, error }) => {
      if (conversationId !== activeId.current) return;
      setStreaming(null);
      setError(error);
    });
    return () => {
      socket.off('chat:chunk'); socket.off('chat:done'); socket.off('chat:error');
    };
  }, [router, loadList, openChat, newChat]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', user?.theme === 'dark');
  }, [user]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [convo, streaming]);

  function send(text = input) {
    text = text.trim();
    if (!text || streaming !== null || !convo) return;
    setInput('');
    setError('');
    setConvo((c) => ({ ...c, messages: [...c.messages, { role: 'user', content: text }] }));
    setStreaming('');
    connectSocket().emit('chat:send', { conversationId: convo._id, text }, (res) => {
      if (res?.error) { setStreaming(null); setError(res.error); }
      else loadList();
    });
  }

  async function rate(messageId, rating) {
    await api(`/api/chat/conversations/${convo._id}/messages/${messageId}/rate`, { method: 'POST', body: { rating } });
    setConvo((c) => ({ ...c, messages: c.messages.map((m) => (m._id === messageId ? { ...m, rating } : m)) }));
  }

  async function removeChat(id) {
    await api('/api/chat/conversations/' + id, { method: 'DELETE' });
    const list = await loadList();
    if (id === activeId.current) list.length ? openChat(list[0]._id) : newChat();
  }

  async function changeCategory(category) {
    await api('/api/chat/conversations/' + convo._id, { method: 'PATCH', body: { category } });
    setConvo({ ...convo, category });
  }

  async function saveSettings(settings) {
    const { user } = await api('/api/auth/settings', { method: 'PATCH', body: settings });
    setUser(user);
    setShowSettings(false);
  }

  function logout() {
    setToken(null);
    disconnectSocket();
    router.replace('/login');
  }

  if (!user || !convo) return <p className="p-8">Loading…</p>;
  const bot = bots.find((b) => b.id === convo.bot) || { name: 'General', emoji: '🌐', description: 'Ask about anything.', starters: [] };

  return (
    <div className="flex h-screen">
      <Sidebar
        botName={user.botName} conversations={conversations} activeId={convo._id} open={menuOpen}
        isAdmin={user.role === 'admin'} bots={bots} onOpen={openChat} onNew={() => setShowPicker(true)} onDelete={removeChat}
        onSettings={() => setShowSettings(true)} onLogout={logout}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b-2 border-violet-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <button className="rounded-lg bg-violet-600 px-3 py-1 text-white md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle chats">☰</button>
          <b className="flex-1 truncate text-lg">{bot.emoji} {convo.title}</b>
          <select value={convo.category} onChange={(e) => changeCategory(e.target.value)} className="rounded-full border-2 border-violet-100 p-1 px-3 dark:bg-slate-800" aria-label="Chat style">
            <option value="casual">😄 Casual</option>
            <option value="professional">💼 Professional</option>
            <option value="creative">🎨 Creative</option>
          </select>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
          {convo.messages.length === 0 && streaming === null && (
            <div className="m-auto text-center text-slate-500">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{bot.emoji} {bot.name} chatbot</h3>
              <p>{bot.description} Try one of these.</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {bot.starters.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border-2 border-violet-500 px-3 py-1 font-semibold text-violet-600">{s}</button>
                ))}
              </div>
            </div>
          )}
          {convo.messages.map((m, i) => (
            <MessageBubble key={m._id || i} message={m} onRate={rate} />
          ))}
          {streaming !== null && (
            streaming === '' ? (
              <div className="flex gap-1 self-start rounded-2xl border-2 border-violet-100 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <span className="dot bg-violet-500" /><span className="dot bg-pink-500 [animation-delay:.2s]" /><span className="dot bg-amber-500 [animation-delay:.4s]" />
              </div>
            ) : (
              <MessageBubble message={{ role: 'assistant', content: streaming }} />
            )
          )}
          {error && <p role="alert" className="self-center text-sm text-pink-600">{error}</p>}
          <div ref={bottom} />
        </div>

        <div className="flex gap-2 border-t-2 border-violet-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <input
            className="flex-1 rounded-full border-2 border-violet-100 px-4 py-3 dark:bg-slate-800"
            placeholder="Type a message" aria-label="Message" value={input}
            onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
          />
          <button onClick={() => send()} disabled={streaming !== null} className="rounded-full bg-teal-500 px-6 font-bold text-white disabled:opacity-50">Send</button>
        </div>
      </main>
      {showPicker && <BotPicker bots={bots} onPick={newChat} onClose={() => setShowPicker(false)} />}
      {showSettings && <SettingsModal user={user} onSave={saveSettings} onClose={() => setShowSettings(false)} />}
    </div>
  );
}

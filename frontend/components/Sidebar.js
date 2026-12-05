const COLORS = ['border-violet-500', 'border-pink-500', 'border-amber-500', 'border-teal-500', 'border-sky-500'];

export default function Sidebar({ bots = [], botName, conversations, activeId, onOpen, onNew, onDelete, onSettings, onLogout, isAdmin, open }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-10 flex w-64 flex-col border-r-2 border-violet-100 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
      <h2 className="bg-gradient-to-r from-violet-600 to-pink-500 p-4 text-xl font-extrabold text-white">{botName} chats</h2>
      <div className="flex-1 space-y-2 overflow-y-auto p-2">
        {conversations.map((c, i) => (
          <div key={c._id} className={`flex rounded-xl border-2 border-l-8 border-violet-50 dark:border-slate-800 ${COLORS[i % 5]} ${c._id === activeId ? 'bg-violet-100 dark:bg-slate-800' : ''}`}>
            <button className="flex-1 truncate p-2 text-left" onClick={() => onOpen(c._id)}>{(bots.find((b) => b.id === c.bot) || {}).emoji || '🌐'} {c.title}</button>
            <button className="px-3 text-slate-400 hover:text-pink-500" aria-label="Delete chat" onClick={() => onDelete(c._id)}>✕</button>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t-2 border-violet-100 p-2 dark:border-slate-800">
        <button onClick={onNew} className="w-full rounded-xl border-2 border-violet-100 p-2 font-semibold dark:border-slate-700">＋ New chat</button>
        <button onClick={onSettings} className="w-full rounded-xl border-2 border-violet-100 p-2 font-semibold dark:border-slate-700">⚙️ Settings</button>
        {isAdmin && <a href="/admin" className="block w-full rounded-xl border-2 border-violet-100 p-2 text-center font-semibold dark:border-slate-700">📊 Admin</a>}
        <button onClick={onLogout} className="w-full rounded-xl p-2 font-semibold text-slate-500">Log out</button>
      </div>
    </aside>
  );
}

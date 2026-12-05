import { useState } from 'react';

export default function SettingsModal({ user, onSave, onClose }) {
  const [botName, setBotName] = useState(user.botName);
  const [theme, setTheme] = useState(user.theme);
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-xl font-bold">⚙️ Settings</h3>
        <label className="block font-semibold">Chatbot name
          <input className="mt-1 w-full rounded-lg border-2 border-violet-100 p-2 dark:bg-slate-800" maxLength={20} value={botName} onChange={(e) => setBotName(e.target.value)} />
        </label>
        <label className="block font-semibold">Theme
          <select className="mt-1 w-full rounded-lg border-2 border-violet-100 p-2 dark:bg-slate-800" value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <button onClick={() => onSave({ botName, theme })} className="w-full rounded-xl bg-violet-600 p-2 font-bold text-white">Save settings</button>
      </div>
    </div>
  );
}

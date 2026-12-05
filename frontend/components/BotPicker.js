const COLORS = ['border-violet-500', 'border-pink-500', 'border-amber-500', 'border-teal-500', 'border-sky-500', 'border-rose-500'];

export default function BotPicker({ bots, onPick, onClose }) {
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-bold">Choose a chatbot</h3>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-pink-500">✕</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {bots.map((b, i) => (
            <button
              key={b.id}
              onClick={() => onPick(b.id)}
              className={`rounded-xl border-2 border-l-8 border-violet-50 p-3 text-left hover:bg-violet-50 dark:border-slate-800 dark:hover:bg-slate-800 ${COLORS[i % 6]}`}
            >
              <div className="text-2xl">{b.emoji}</div>
              <b className="block">{b.name}</b>
              <span className="text-sm text-slate-500">{b.description}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

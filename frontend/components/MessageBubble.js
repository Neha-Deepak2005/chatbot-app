import ReactMarkdown from 'react-markdown';

export default function MessageBubble({ message, onRate }) {
  const mine = message.role === 'user';
  return (
    <div className={`flex max-w-[85%] flex-col gap-1 md:max-w-[70%] ${mine ? 'self-end' : 'self-start'}`}>
      <div
        className={`break-words rounded-2xl px-4 py-2 ${mine
          ? 'whitespace-pre-wrap rounded-br-sm bg-gradient-to-r from-pink-500 to-amber-400 text-white'
          : 'md rounded-bl-sm border-2 border-violet-100 bg-white dark:border-slate-700 dark:bg-slate-900'
          }`}
      >
        {mine ? message.content : <ReactMarkdown>{message.content}</ReactMarkdown>}
      </div>
      {!mine && message._id && onRate && (
        <div className="flex gap-1">
          {[['👍', 1], ['👎', -1]].map(([icon, val]) => (
            <button
              key={val}
              aria-label={val > 0 ? 'Good answer' : 'Bad answer'}
              onClick={() => onRate(message._id, message.rating === val ? 0 : val)}
              className={`rounded-lg px-2 py-0.5 text-base ${message.rating === val ? 'bg-teal-200 dark:bg-teal-800' : 'opacity-50 hover:opacity-100'}`}
            >
              {icon}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

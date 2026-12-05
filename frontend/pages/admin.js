import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { api, getToken } from '../services/api';

const Card = ({ label, value, color }) => (
  <div className={`rounded-2xl p-4 text-white ${color}`}>
    <b className="block text-3xl">{value ?? 0}</b>{label}
  </div>
);

export default function Admin() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) return void router.replace('/login');
    api('/api/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, [router]);

  if (error) return <p className="p-8">{error}. <a className="text-violet-600" href="/chat">Back to chat</a></p>;
  if (!stats) return <p className="p-8">Loading…</p>;

  const max = Math.max(1, ...stats.byCategory.map((c) => c.chats));
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">📊 Admin analytics</h1>
        <a href="/chat" className="font-semibold text-violet-600">Back to chat</a>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Users" value={stats.users} color="bg-violet-600" />
        <Card label="Chats" value={stats.conversations} color="bg-pink-500" />
        <Card label="Messages" value={stats.messages} color="bg-teal-500" />
        <Card label="Avg reply (ms)" value={Math.round(stats.avgMs || 0)} color="bg-sky-500" />
      </div>
      <p>Answer ratings: 👍 {stats.up || 0} · 👎 {stats.down || 0} (of {stats.replies || 0} replies)</p>
      <section>
        <h2 className="mb-2 font-bold">Chats by style</h2>
        {stats.byCategory.map((c) => (
          <div key={c._id} className="my-1 flex items-center gap-2">
            <span className="w-28 capitalize">{c._id}</span>
            <i className="block h-3 rounded-full bg-violet-500" style={{ width: (c.chats / max) * 200 }} />{c.chats}
          </div>
        ))}
      </section>
      <section>
        <h2 className="mb-2 font-bold">Most active users</h2>
        {stats.topUsers.map((u) => (
          <div key={u._id} className="flex justify-between border-b border-violet-100 py-1 dark:border-slate-800">
            <span>{u.email}</span><span>{u.messages} messages</span>
          </div>
        ))}
      </section>
    </main>
  );
}

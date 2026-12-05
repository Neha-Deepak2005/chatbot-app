import { useState } from 'react';
import { useRouter } from 'next/router';
import { api, setToken } from '../services/api';

export default function Login() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api(`/api/auth/${signup ? 'signup' : 'login'}`, { method: 'POST', body: { email, password } });
      setToken(data.token);
      router.push('/chat');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-violet-600 via-pink-500 to-amber-400 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 className="text-3xl font-extrabold">🤖 AI Chatbot</h1>
        <p className="text-slate-500">{signup ? 'Create your account.' : 'Log in to continue.'}</p>
        <input className="w-full rounded-xl border-2 border-violet-100 p-3 dark:bg-slate-800" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="w-full rounded-xl border-2 border-violet-100 p-3 dark:bg-slate-800" type="password" placeholder="Password (6+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {error && <p role="alert" className="text-sm text-pink-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-violet-600 p-3 font-bold text-white hover:bg-violet-700 disabled:opacity-60">
          {loading ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}
        </button>
        <button type="button" onClick={() => setSignup(!signup)} className="w-full text-sm font-semibold text-violet-600">
          {signup ? 'Have an account? Log in' : 'New here? Sign up'}
        </button>
      </form>
    </main>
  );
}

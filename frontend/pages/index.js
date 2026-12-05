import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { getToken } from '../services/api';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace(getToken() ? '/chat' : '/login');
  }, [router]);
  return null;
}

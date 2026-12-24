import { useEffect, useState } from 'react';

const UNAUTHORIZED = 401;

export interface User {
  /** Key your own users by this: names and emails change. */
  sub: string;
  name: string;
  email?: string;
  roles: string[];
}

type Answer = { state: 'asking' } | { state: 'signed-out' } | { state: 'failed' } | { state: 'signed-in'; user: User };

async function askServer(): Promise<Answer> {
  const response = await fetch('/api/me');
  if (response.status === UNAUTHORIZED) return { state: 'signed-out' };
  if (!response.ok) return { state: 'failed' };
  return { state: 'signed-in', user: await response.json() };
}

/** Who is signed in, once the server has said. */
export function useUser(): Answer {
  const [answer, setAnswer] = useState<Answer>({ state: 'asking' });
  useEffect(() => {
    askServer().then(setAnswer, () => setAnswer({ state: 'failed' }));
  }, []);
  return answer;
}

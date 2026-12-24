import { createRoot } from 'react-dom/client';
import { useUser } from './user';

function App() {
  const answer = useUser();
  if (answer.state === 'asking') return null;
  if (answer.state === 'failed') return <p>The server did not answer. Reload the page.</p>;
  if (answer.state === 'signed-out') return <a href="/auth/login">Sign in</a>;
  const { user } = answer;
  return (
    <>
      <h1>Hello {user.name}</h1>
      <pre>{JSON.stringify(user, null, 2)}</pre>
      <form method="post" action="/auth/logout"><button>Sign out</button></form>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);

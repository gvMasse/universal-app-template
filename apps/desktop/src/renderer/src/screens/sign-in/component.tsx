import { useState } from 'react';
import { useSignIn } from './setter';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { submit, error, pending } = useSignIn();

  return (
    <form
      className="card"
      onSubmit={event => {
        event.preventDefault();
        void submit({ email, password });
      }}
    >
      <h1>Sign in</h1>
      <p className="muted">Use the same account as on the web and mobile apps.</p>
      <label>
        E-mail
        <input type="email" value={email} onChange={event => setEmail(event.target.value)} />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={event => setPassword(event.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending}>
        Sign in
      </button>
    </form>
  );
}

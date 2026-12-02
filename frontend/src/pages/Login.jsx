import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { submitAuth, tokenKey } from '../services/api.js';
export default function Login() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setMessage('');
    try {
      const { accessToken } = await submitAuth('login', fields);
      localStorage.setItem(tokenKey, accessToken);
      navigate('/dashboard', { replace: true });
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <main><h1>Log in</h1><form onSubmit={submit}>
    <p><label>Email <input name="email" type="email" autoComplete="email" required /></label></p>
    <p><label>Password <input name="password" type="password" minLength={8} maxLength={72} autoComplete="current-password" required /></label></p>
    <button disabled={busy}>Log in</button>
    {message && <p role="alert">{message}</p>}
  </form><p><Link to="/register">Create an account</Link></p></main>;
}

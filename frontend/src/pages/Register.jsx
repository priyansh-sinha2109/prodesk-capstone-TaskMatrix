import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { submitAuth } from '../services/api.js';
export default function Register() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setMessage('');
    try { await submitAuth('register', fields); navigate('/login'); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <main><h1>Register</h1><form onSubmit={submit}>
    <p><label>Name <input name="displayName" autoComplete="name" maxLength={80} required /></label></p>
    <p><label>Email <input name="email" type="email" autoComplete="email" required /></label></p>
    <p><label>Password <input name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></label></p>
    <button disabled={busy}>Register</button>
    {message && <p role="alert">{message}</p>}
  </form><p><Link to="/login">Log in</Link></p></main>;
}

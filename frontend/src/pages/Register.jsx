import AuthForm from '../components/AuthForm.jsx';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  return <AuthForm register {...{submit,busy,message}}/>;
}

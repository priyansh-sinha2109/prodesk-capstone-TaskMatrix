import AuthForm from '../components/AuthForm.jsx';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  return <AuthForm {...{submit,busy,message}}/>;
}

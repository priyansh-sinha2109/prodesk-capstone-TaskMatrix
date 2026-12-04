import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Dashboard from '../pages/Dashboard.jsx';
import { getProfile, tokenKey } from '../services/api.js';
export default function ProtectedRoute({ children }) {
  const [state, setState] = useState({ checking: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    const token = localStorage.getItem(tokenKey);
    function reject() { localStorage.removeItem(tokenKey); setState({ checking: false }); }
    async function check() {
      if (!token) return reject();
      try {
        const user = await getProfile(token, controller.signal);
        if (controller.signal.aborted) return;
        if (!user) return reject();
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const remaining = JSON.parse(atob(payload)).exp * 1000 - Date.now();
        if (remaining <= 0) return reject();
        timer = window.setTimeout(reject, remaining);
        setState({ checking: false, user });
      } catch {
        if (!controller.signal.aborted) setState({ checking: false, error: true });
      }
    }
    function storageChanged(event) {
      if (event.key === tokenKey || event.key === null) {
        controller.abort(); window.clearTimeout(timer);
        setState({ checking: true });
        setAttempt(value => value + 1);
      }
    }
    window.addEventListener('storage', storageChanged);
    void check();
    return () => { controller.abort(); window.clearTimeout(timer); window.removeEventListener('storage', storageChanged); };
  }, [attempt]);
  if (state.checking) return <main>Checking session.</main>;
  if (state.error) return <main role="alert">Unable to verify your session. <button onClick={() => {
    setState({ checking: true }); setAttempt(value => value + 1);
  }}>Retry</button></main>;
  if (!state.user) return <Navigate to="/login" replace />;
  return children ?? <Dashboard user={state.user} />;
}

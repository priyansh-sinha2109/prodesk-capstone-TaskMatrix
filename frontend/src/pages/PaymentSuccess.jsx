import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { request } from '../services/api.js';

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const id = params.get('session_id');
  const [message, setMessage] = useState('Checking payment…');
  useEffect(() => {
    const controller = new AbortController();
    if (!id) {
      setMessage('Checkout session unavailable.');
      return;
    }
    request('/payments/checkout-sessions/' + encodeURIComponent(id), 'GET', undefined, controller.signal)
      .then(({ paid }) => setMessage(paid ? 'Test payment successful' : 'Payment is incomplete.'))
      .catch(error => { if (!controller.signal.aborted) setMessage(error.message); });
    return () => controller.abort();
  }, [id]);
  return <main className="auth-page"><section className="auth-card">
    <h1>{message}</h1><Link className="btn btn-primary" to="/dashboard">Return to dashboard</Link>
  </section></main>;
}

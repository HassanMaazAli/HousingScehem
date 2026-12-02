import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import TextField from '../components/TextField';
import Alert from '../components/Alert';
import { api } from '../lib/api';
import { validateEmail } from '../lib/validation';
import { friendlyAuthError } from '../lib/authErrors';

const MailIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
  </svg>
);

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [sentTo, setSentTo] = useState('');

  const error = validateEmail(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    setFeedback(null);

    if (error) return;
    setLoading(true);
    try {
      const clean = email.trim();
      await api.forgotPassword({ email: clean });
      setSentTo(clean);
    } catch (err) {
      setFeedback({ type: 'error', text: friendlyAuthError(err) });
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <AuthLayout title="Check your inbox" subtitle="Password reset link sent.">
        <div className="status-box">
          <div className="status-icon ok" aria-hidden="true">✉</div>
          <p>
            If an account exists for <strong>{sentTo}</strong>, we&apos;ve sent a link to reset your password. The link
            expires soon, so use it right away. Don&apos;t forget to check your spam folder.
          </p>
          <div className="status-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSentTo('');
                setFeedback(null);
              }}
            >
              Use a different email
            </button>
            <Link to="/login" className="btn btn-primary btn-link">
              Back to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter the email linked to your account and we'll send you a reset link."
      footer={
        <>
          Remembered it? <Link to="/login">Back to Login</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

        <TextField
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (feedback) setFeedback(null);
          }}
          onBlur={() => setTouched(true)}
          error={touched ? error : ''}
          icon={MailIcon}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
          autoFocus
        />

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Sending…
            </>
          ) : (
            'Send Reset Link'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

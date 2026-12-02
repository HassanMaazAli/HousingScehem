import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import TextField from '../components/TextField';
import PasswordField from '../components/PasswordField';
import Alert from '../components/Alert';
import { api } from '../lib/api';
import { validateEmail, validateLoginPassword } from '../lib/validation';
import { friendlyAuthError } from '../lib/authErrors';

const MailIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(
    location.state?.message ? { type: 'success', text: location.state.message } : null
  );

  const errors = {
    email: validateEmail(values.email),
    password: validateLoginPassword(values.password),
  };
  const shown = (name) => (touched[name] ? errors[name] : '');

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    if (feedback) setFeedback(null);
  };
  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFeedback(null);

    if (errors.email || errors.password) {
      setFeedback({ type: 'error', text: 'Please fix the highlighted fields and try again.' });
      return;
    }
    setLoading(true);
    try {
      await api.login({ email: values.email.trim(), password: values.password });

      setFeedback({ type: 'success', text: 'Login successful! Redirecting to your dashboard…' });
      const target = location.state?.from || '/dashboard';
      setTimeout(() => navigate(target, { replace: true }), 700);
    } catch (err) {
      setFeedback({ type: 'error', text: friendlyAuthError(err) });
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your residence, payments and community updates."
      footer={
        <>
          Don&apos;t have an account? <Link to="/signup">Create one</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

        <TextField
          id="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('email')}
          icon={MailIcon}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
          autoFocus
        />

        <PasswordField
          id="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('password')}
          autoComplete="current-password"
          disabled={loading}
        />

        <div className="form-row">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Signing in…
            </>
          ) : (
            'Login'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

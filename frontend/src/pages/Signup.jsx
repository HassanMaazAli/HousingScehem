import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import TextField from '../components/TextField';
import PasswordField from '../components/PasswordField';
import PasswordRequirements from '../components/PasswordRequirements';
import Alert from '../components/Alert';
import { api } from '../lib/api';
import { validateName, validateEmail, validateNewPassword, validateConfirm } from '../lib/validation';
import { friendlyAuthError } from '../lib/authErrors';

const UserIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4 0-8 2-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-3-4-5-8-5Z" />
  </svg>
);
const MailIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
  </svg>
);

const EMPTY = { fullName: '', email: '', password: '', confirm: '' };

export default function Signup() {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [done, setDone] = useState(false);

  const errors = {
    fullName: validateName(values.fullName),
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
    confirm: validateConfirm(values.password, values.confirm),
  };
  const shown = (name) => (touched[name] ? errors[name] : '');

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    if (feedback) setFeedback(null);
  };
  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, password: true, confirm: true });
    setFeedback(null);

    if (Object.values(errors).some(Boolean)) {
      setFeedback({ type: 'error', text: 'Please fix the highlighted fields and try again.' });
      return;
    }
    setLoading(true);
    try {
      const data = await api.signup({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      if (!data.needsEmailConfirmation) {
        // Email confirmation is disabled in the Supabase project: the backend already logged the user in.
        setFeedback({ type: 'success', text: 'Account created! Redirecting to your dashboard…' });
        setTimeout(() => navigate('/dashboard', { replace: true }), 800);
        return;
      }

      // Email confirmation is enabled.
      setDone(true);
      setValues(EMPTY);
      setTouched({});
      setLoading(false);
    } catch (err) {
      setFeedback({ type: 'error', text: friendlyAuthError(err) });
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Check your email" subtitle="Your account has been created.">
        <div className="status-box">
          <div className="status-icon ok" aria-hidden="true">✓</div>
          <p>
            We sent a confirmation link to your email address. Click it to verify your account, then come back and log in.
          </p>
          <div className="status-actions">
            <Link to="/login" className="btn btn-primary btn-link">
              Go to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join your housing community in less than a minute."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

        <TextField
          id="fullName"
          label="Full name"
          value={values.fullName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('fullName')}
          icon={UserIcon}
          placeholder="Ahmed Khan"
          autoComplete="name"
          disabled={loading}
          autoFocus
        />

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
        />

        <PasswordField
          id="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('password')}
          autoComplete="new-password"
          disabled={loading}
        />

        <PasswordRequirements password={values.password} />

        <PasswordField
          id="confirm"
          label="Confirm password"
          value={values.confirm}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('confirm')}
          autoComplete="new-password"
          disabled={loading}
        />

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Creating account…
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

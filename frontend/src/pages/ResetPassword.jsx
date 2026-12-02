import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import PasswordField from '../components/PasswordField';
import PasswordRequirements from '../components/PasswordRequirements';
import Alert from '../components/Alert';
import { api } from '../lib/api';
import { validateNewPassword, validateConfirm } from '../lib/validation';
import { friendlyAuthError } from '../lib/authErrors';

// The email link opens this page as /reset-password#access_token=...&refresh_token=...&type=recovery
// Pure function: read the tokens once without side effects.
function readRecoveryTokens() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (params.get('type') === 'recovery' && accessToken && refreshToken && !params.get('error')) {
    return { accessToken, refreshToken };
  }
  return null;
}

export default function ResetPassword() {
  const navigate = useNavigate();

  const [tokens] = useState(readRecoveryTokens);
  const [done, setDone] = useState(false);
  const [values, setValues] = useState({ password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Remove the tokens from the address bar (they stay in memory for the submit).
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const errors = {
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
    setTouched({ password: true, confirm: true });
    setFeedback(null);

    if (errors.password || errors.confirm) {
      setFeedback({ type: 'error', text: 'Please fix the highlighted fields and try again.' });
      return;
    }

    setLoading(true);
    try {
      await api.resetPassword({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        password: values.password,
      });

      setDone(true);
      setTimeout(
        () =>
          navigate('/login', {
            replace: true,
            state: { message: 'Password updated successfully. Please log in with your new password.' },
          }),
        2200
      );
    } catch (err) {
      setFeedback({ type: 'error', text: friendlyAuthError(err) });
      setLoading(false);
    }
  };

  if (!tokens) {
    return (
      <AuthLayout title="Link invalid or expired" subtitle="We couldn't verify this password reset link.">
        <div className="status-box">
          <div className="status-icon bad" aria-hidden="true">!</div>
          <p>Reset links can only be used once and expire after a short time. Please request a new one.</p>
          <div className="status-actions">
            <Link to="/forgot-password" className="btn btn-primary btn-link">
              Request a new link
            </Link>
            <Link to="/login" className="btn btn-outline btn-link">
              Back to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Password updated" subtitle="Your password has been changed.">
        <div className="status-box">
          <div className="status-icon ok" aria-hidden="true">✓</div>
          <p>Redirecting you to the login page…</p>
          <div className="status-actions">
            <Link to="/login" className="btn btn-primary btn-link">
              Go to Login now
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
      footer={
        <>
          Changed your mind? <Link to="/login">Back to Login</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

        <PasswordField
          id="password"
          label="New password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown('password')}
          autoComplete="new-password"
          disabled={loading}
          autoFocus
        />

        <PasswordRequirements password={values.password} />

        <PasswordField
          id="confirm"
          label="Confirm new password"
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
              <span className="spinner" /> Updating…
            </>
          ) : (
            'Update Password'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

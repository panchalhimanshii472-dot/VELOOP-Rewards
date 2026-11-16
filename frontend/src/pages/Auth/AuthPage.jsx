import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VeloopMonogramBadge } from '../../assets/RewardArtwork';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../services/apiClient';
import { resetPasswordRequest } from '../../services/authApi';
import styles from './AuthPage.module.css';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccessMessage(null);
  }, [initialMode]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setSuccessMessage(null);
    setPassword('');
    setConfirmPassword('');
    if (nextMode !== 'forgot') {
      navigate(nextMode === 'register' ? '/register' : '/login', { replace: true });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await register({ name, email, password });
        navigate('/daily-streak', { replace: true });
      } else if (mode === 'login') {
        await login({ email, password });
        navigate('/daily-streak', { replace: true });
      } else if (mode === 'forgot') {
        if (password !== confirmPassword) {
          setError('New password and confirm password do not match.');
          setSubmitting(false);
          return;
        }
        const res = await resetPasswordRequest({ email, newPassword: password });
        setSuccessMessage(res.message || 'Password reset successfully! Please sign in with your new password.');
        setPassword('');
        setConfirmPassword('');
        setMode('login');
      }
    } catch (err) {
      const parsed = extractApiError(err, 'Operation failed. Please verify your details.');
      setError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.authScreen}>
      <section className={styles.authCard} aria-label="VELoop Authentication">
        <div className={styles.brandTop}>
          <VeloopMonogramBadge size={40} />
          <h1 className={styles.brandTitle}>
            VELoop <span className={styles.brandGold}>Rewards</span>
          </h1>
        </div>

        <div className={styles.tabRow} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`${styles.tabBtn} ${mode === 'login' ? styles.tabBtnActive : ''}`}
            onClick={() => handleModeSwitch('login')}
            disabled={submitting}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`${styles.tabBtn} ${mode === 'register' ? styles.tabBtnActive : ''}`}
            onClick={() => handleModeSwitch('register')}
            disabled={submitting}
          >
            Register
          </button>
        </div>

        {successMessage && (
          <div className={styles.successAlert} role="status">
            {successMessage}
          </div>
        )}

        {error && (
          <div className={styles.errorAlert} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="mb-3">
              <label htmlFor="authName" className={styles.fieldLabel}>
                Full Name
              </label>
              <input
                id="authName"
                type="text"
                className={`form-control ${styles.darkInput}`}
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                disabled={submitting}
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="authEmail" className={styles.fieldLabel}>
              {mode === 'forgot' ? 'Registered Email Address' : 'Email Address'}
            </label>
            <input
              id="authEmail"
              type="email"
              className={`form-control ${styles.darkInput}`}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="authPassword" className={styles.fieldLabel}>
              {mode === 'forgot' ? 'New Password' : 'Password'}
            </label>
            <input
              id="authPassword"
              type="password"
              className={`form-control ${styles.darkInput}`}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={submitting}
            />
          </div>

          {mode === 'login' && (
            <div className={styles.forgotRow}>
              <button
                type="button"
                className={styles.forgotLink}
                onClick={() => handleModeSwitch('forgot')}
                disabled={submitting}
              >
                Forgot password?
              </button>
            </div>
          )}

          {mode === 'forgot' && (
            <div className="mb-3">
              <label htmlFor="authConfirmPassword" className={styles.fieldLabel}>
                Confirm New Password
              </label>
              <input
                id="authConfirmPassword"
                type="password"
                className={`form-control ${styles.darkInput}`}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                disabled={submitting}
              />
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting
              ? 'Processing...'
              : mode === 'register'
                ? 'Create VELoop Account'
                : mode === 'forgot'
                  ? 'Reset Password'
                  : 'Sign In to Daily Streak'}
          </button>

          {mode === 'forgot' && (
            <div className={styles.backRow}>
              <button
                type="button"
                className={styles.backLink}
                onClick={() => handleModeSwitch('login')}
                disabled={submitting}
              >
                ← Back to Login
              </button>
            </div>
          )}
        </form>
      </section>
    </main>
  );
}

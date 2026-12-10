import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buttonClass, inputClass, labelClass } from '../ui/styles';

export default function Auth() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login({ username: form.username, password: form.password });
      } else {
        await register(form);
      }
      const redirectTo = location.state?.from?.pathname || '/home';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-paper">CODING ARENA</h1>
          <p className="text-muted text-sm mt-2">Compete. Submit. Get judged.</p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-6">
          <div className="flex gap-1 mb-6 border-b border-line">
            <button
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                mode === 'login' ? 'text-paper border-b-2 border-paper' : 'text-muted hover:text-paper'
              }`}
              onClick={() => setMode('login')}
              type="button"
            >
              Log in
            </button>
            <button
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                mode === 'register' ? 'text-paper border-b-2 border-paper' : 'text-muted hover:text-paper'
              }`}
              onClick={() => setMode('register')}
              type="button"
            >
              Register
            </button>
          </div>

          <form onSubmit={submit} autoComplete="off">
            <label className={labelClass}>
              Username
              <input
                name="arena-username"
                autoComplete="off"
                className={inputClass}
                value={form.username}
                onChange={update('username')}
                required
              />
            </label>
            {mode === 'register' && (
              <label className={labelClass}>
                Email
                <input
                  name="arena-email"
                  type="email"
                  autoComplete="off"
                  className={inputClass}
                  value={form.email}
                  onChange={update('email')}
                  required
                />
              </label>
            )}
            <label className={labelClass}>
              Password
              <input
                name="arena-password"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                value={form.password}
                onChange={update('password')}
                required
              />
            </label>
            {error && <p className="text-danger text-sm mb-4">{error}</p>}
            <button type="submit" disabled={busy} className={`${buttonClass} w-full`}>
              {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

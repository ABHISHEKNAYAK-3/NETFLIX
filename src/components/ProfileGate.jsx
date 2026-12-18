import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FALLBACK_COLORS = [
  '#E50914',
  '#0071EB',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
];

function isImageUrl(value) {
  return (
    typeof value === 'string' &&
    (value.startsWith('http://') ||
      value.startsWith('https://') ||
      value.startsWith('/') ||
      value.startsWith('data:'))
  );
}

function ProfileCardAvatar({ profile, index }) {
  const avatar = profile?.avatar;
  const name = profile?.name || 'Profile';
  const bgColor =
    profile?.avatarColor || FALLBACK_COLORS[index % FALLBACK_COLORS.length];

  if (isImageUrl(avatar)) {
    return (
      <img
        src={avatar}
        alt={name}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      className="w-full h-full flex items-center justify-center relative select-none"
      style={{
        background: `linear-gradient(135deg, ${bgColor} 0%, #181818 140%)`,
      }}
    >
      <span className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow">
        {avatar && avatar.length <= 2
          ? avatar
          : name.slice(0, 1).toUpperCase()}
      </span>
      {/* Subtle Netflix-style smile motif */}
      <span
        className="absolute bottom-3 w-8 h-1.5 rounded-full bg-white/30"
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Netflix "Who's watching?" profile selection screen with an inline
 * Sign In / Register account toggle wired to AppContext authentication.
 */
export default function ProfileGate() {
  const {
    profiles = [],
    selectProfile,
    user,
    login,
    register,
    logout,
    showToast,
  } = useApp();

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setError('');
  };

  const validateForm = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (!password || password.length < 4) {
      return 'Password must be at least 4 characters long.';
    }
    return '';
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const trimmedEmail = email.trim();
      const trimmedName = name.trim();

      if (authMode === 'login') {
        await login({ email: trimmedEmail, password });
        showToast?.(`Signed in as ${trimmedEmail}`, 'success');
      } else {
        await register({
          email: trimmedEmail,
          password,
          ...(trimmedName ? { name: trimmedName } : {}),
        });
        showToast?.(
          `Account created for ${trimmedName || trimmedEmail}`,
          'success'
        );
      }

      setPassword('');
      setAuthOpen(false);
    } catch (err) {
      setError(
        err?.message || 'Authentication failed. Please check your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = () => {
    logout();
    showToast?.('Signed out of account', 'info');
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col">
      {/* Subtle Top-Left NETFLIX Logo */}
      <header className="px-6 md:px-12 py-5 flex items-center justify-between">
        <span className="text-netflix-red font-black tracking-tighter text-2xl md:text-3xl select-none">
          NETFLIX
        </span>

        {user && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-300 bg-zinc-900/90 border border-zinc-800 px-3 py-1.5 rounded-full">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate max-w-[160px] sm:max-w-xs">
              {user.name || user.email}
            </span>
          </div>
        )}
      </header>

      {/* Centered Profile Selection */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-16 pt-4">
        <div className="w-full max-w-4xl flex flex-col items-center text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Who&apos;s watching?
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-2">
            Select a profile to start streaming personalized recommendations.
          </p>

          {/* Profiles Grid */}
          <div className="mt-8 sm:mt-10 flex flex-wrap items-start justify-center gap-5 sm:gap-7 md:gap-8">
            {profiles.map((profile, index) => {
              const key = profile.id ?? profile.name ?? index;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectProfile(profile)}
                  className="group flex flex-col items-center gap-3 w-28 sm:w-36 focus:outline-none"
                >
                  <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-lg overflow-hidden bg-zinc-800 ring-2 ring-transparent transition-all duration-200 group-hover:ring-4 group-hover:ring-white group-focus-visible:ring-4 group-focus-visible:ring-white group-hover:scale-105 shadow-xl">
                    <ProfileCardAvatar profile={profile} index={index} />

                    {profile.isKids && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-sky-500 text-white text-[10px] font-extrabold uppercase tracking-wider shadow">
                        Kids
                      </span>
                    )}
                  </div>

                  <span className="text-sm sm:text-base font-medium text-zinc-400 group-hover:text-white group-focus-visible:text-white transition-colors truncate max-w-full">
                    {profile.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Account / Sign In Toggle */}
          <div className="mt-10 sm:mt-12">
            <button
              type="button"
              onClick={() => {
                setAuthOpen((prev) => !prev);
                setError('');
              }}
              aria-expanded={authOpen}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-zinc-600 hover:border-white text-sm font-medium text-zinc-300 hover:text-white bg-zinc-900/60 hover:bg-zinc-800/80 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{authOpen ? 'Close Account Panel' : 'Sign In / Account'}</span>
            </button>
          </div>

          {/* Inline Sign In / Register Panel */}
          {authOpen && (
            <section
              aria-label="Account Authentication"
              className="mt-6 w-full max-w-md rounded-xl bg-[#181818] border border-zinc-800 p-6 text-left shadow-2xl"
            >
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                        Signed In
                      </p>
                      <h2 className="text-lg font-bold text-white mt-0.5">
                        {user.name || 'Netflix Member'}
                      </h2>
                      {user.email && (
                        <p className="text-sm text-zinc-400">{user.email}</p>
                      )}
                    </div>
                    <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                  </div>

                  <p className="text-xs text-zinc-400">
                    Choose any profile above to continue watching, or sign out
                    below to switch accounts.
                  </p>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-semibold transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Mode Tabs */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-zinc-900 border border-zinc-800 mb-5">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className={`py-2 rounded-md text-sm font-semibold transition-colors ${
                        authMode === 'login'
                          ? 'bg-netflix-red text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className={`py-2 rounded-md text-sm font-semibold transition-colors ${
                        authMode === 'register'
                          ? 'bg-netflix-red text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Register
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
                    {authMode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-xs font-medium text-zinc-300 mb-1.5"
                        >
                          Name <span className="text-zinc-500">(optional)</span>
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Morgan"
                          autoComplete="name"
                          className="w-full px-3.5 py-2.5 rounded-md bg-zinc-900 border border-zinc-700 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="w-full px-3.5 py-2.5 rounded-md bg-zinc-900 border border-zinc-700 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter password (4+ characters)"
                          autoComplete={
                            authMode === 'login'
                              ? 'current-password'
                              : 'new-password'
                          }
                          className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-zinc-900 border border-zinc-700 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-red-500/10 border border-red-500/40 text-xs text-red-300"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-netflix-red hover:bg-netflix-red-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {authMode === 'login'
                              ? 'Signing In...'
                              : 'Creating Account...'}
                          </span>
                        </>
                      ) : authMode === 'login' ? (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>Sign In</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Create Account</span>
                        </>
                      )}
                    </button>
                  </form>

                  <p className="mt-4 pt-3 border-t border-zinc-800 text-xs text-zinc-400 leading-relaxed">
                    <span className="text-zinc-200 font-medium">Demo hint:</span>{' '}
                    Mock auth works with any valid email and password, and is
                    ready to connect to backend{' '}
                    <code className="text-zinc-300">/auth/login</code>.
                  </p>
                </>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

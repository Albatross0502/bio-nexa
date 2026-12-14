import React, { useState } from 'react';
import {
  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldAlert
} from 'lucide-react';
import { adminApi, AdminUser } from '../../services/admin/adminApiClient';

interface AdminLoginModalProps {
  onSuccess: (user: AdminUser) => void;
  onCancel?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onSuccess, onCancel }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requires2fa, setRequires2fa] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [retryAfterSec, setRetryAfterSec] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setIsLoading(true);
    setErrorMsg(null);
    setRemainingAttempts(null);
    setRetryAfterSec(null);

    try {
      const response = await adminApi.login(
        username.trim(),
        password,
        requires2fa ? totpCode.trim() : undefined
      );
      onSuccess(response.user);
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
      if (err.requires2fa || err.code === 'MFA_REQUIRED' || err.code === 'INVALID_2FA_CODE') {
        setRequires2fa(true);
      }
      if (err.remainingAttempts !== undefined) {
        setRemainingAttempts(err.remainingAttempts);
      }
      if (err.retryAfterSec !== undefined) {
        setRetryAfterSec(err.retryAfterSec);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-[#0B2A5B] to-slate-950 p-6 text-white text-center relative overflow-hidden">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 mb-3 shadow-inner">
            <Shield className="w-7 h-7 text-teal-300" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            BIO-INEXA Operations Portal
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
            Restricted administrative area. Server-side session verification required.
          </p>
        </div>

        {/* Login Form Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5 flex-1">
                <div className="font-bold">{errorMsg}</div>
                {remainingAttempts !== null && remainingAttempts > 0 && (
                  <div className="text-xs text-rose-700 dark:text-rose-400">
                    {remainingAttempts} attempt{remainingAttempts === 1 ? '' : 's'} remaining before temporary account lockout.
                  </div>
                )}
                {retryAfterSec && retryAfterSec > 0 && (
                  <div className="text-xs font-mono text-rose-700 dark:text-rose-300">
                    Rate limit triggered. Retry in {retryAfterSec}s.
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Username / Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-username"
                className="block font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Administrator Username / Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="admin-login-username"
                  type="text"
                  autoComplete="username"
                  required
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@bionexa.org"
                  className="w-full min-h-[42px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#0F7A6E]"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-login-password"
                  className="block font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Master Password
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  Server Scrypt Protected
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password..."
                  className="w-full min-h-[42px] pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#0F7A6E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide administrator password' : 'Show administrator password'}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-h-[36px] min-w-[36px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {requires2fa && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-login-totp"
                    className="block font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    2FA Authenticator Code
                  </label>
                  <span className="text-[11px] text-[#0F7A6E] dark:text-[#66DCCB] font-mono">
                    RFC 6238 TOTP
                  </span>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="admin-login-totp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    autoFocus
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0F7A6E]"
                  />
                </div>
              </div>
            )}

            {/* Security Notice Box */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                <KeyRound className="w-3.5 h-3.5 text-[#0F7A6E]" aria-hidden="true" />
                <span>Access Policy</span>
              </div>
              <p>
                Administrator username and password are verified via server environment configuration and HttpOnly session cookies.
              </p>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={isLoading || (retryAfterSec !== null && retryAfterSec > 0)}
              className="w-full min-h-[44px] py-3 px-4 bg-[#071D38] hover:bg-[#12385A] dark:bg-[#0F7A6E] dark:hover:bg-[#0C655B] disabled:opacity-60 text-white font-bold text-sm rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <span>Authenticating Session...</span>
              ) : (
                <>
                  <span>Sign In to Admin Console</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="w-full min-h-[40px] py-2 text-slate-600 dark:text-slate-300 hover:text-[#071D38] dark:hover:text-white text-xs font-semibold cursor-pointer"
              >
                Return to Public Website
              </button>
            )}
          </form>

          {/* Legal / Access Logging Disclosure */}
          <div className="pt-2 text-center text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
            Protected under Section 6 &amp; 11 Access Control Standards. All logins are audited with rate-limiting abuse protection.
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
  onNavigateHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccess,
  onNavigateHome,
}) => {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/status');
        const data = await res.json();
        if (mounted && res.ok) {
          setNeedsSetup(Boolean(data.needsSetup));
        }
      } catch {
        // Default cleanly to standard login screen
      } finally {
        if (mounted) setCheckingStatus(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const payload = needsSetup
        ? { email, password, displayName }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      onSuccess(data.token);
    } catch (err: any) {
      setError(err.message || 'Unable to authenticate. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full h-11 pl-10 pr-4 bg-white border border-[#0B4654]/20 rounded-[12px] text-sm text-[#0C2318] placeholder:text-[#6E8287] focus:outline-none focus:border-[#FF6D45] transition-colors';

  return (
    <div className="min-h-screen bg-[#0B4654] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-[#F0FDFE] rounded-[24px] p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#0B4654] flex items-center justify-center text-[#FF6D45]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-base font-bold uppercase tracking-tight text-[#0B4654]">
                ADDU GLOBAL
              </p>
              <p className="text-xs text-[#4D6459]">Freshness Beyond Borders.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-xs font-semibold text-[#0B4654] hover:text-[#FF6D45] inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Website</span>
          </button>
        </div>

        <h1 className="text-2xl font-semibold text-[#0B4654] tracking-tight">
          {checkingStatus
            ? 'Checking Admin Portal...'
            : needsSetup
            ? 'Create Primary Admin Account'
            : 'Administrator Sign In'}
        </h1>
        <p className="text-sm text-[#4D6459] mt-2 leading-relaxed">
          {needsSetup
            ? 'Configure your Super Admin email and password stored securely in the database to unlock the Addu Global export dashboard.'
            : 'Sign in with your Addu Global administrator email and password to manage produce, buyers, enquiries, export orders, and website content.'}
        </p>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-[12px]">
            {error}
          </div>
        )}

        {checkingStatus ? (
          <div className="py-10 flex justify-center">
            <div className="w-8 h-8 border-2 border-[#FF6D45] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Administrator Name
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#4D6459] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Export Director"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#4D6459] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@adduglobal.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                Password {needsSetup && '(min. 8 characters)'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#4D6459] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={needsSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#4D6459] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="dtbtn mt-2 w-full py-3.5 px-5 text-sm font-medium disabled:opacity-60 gap-2.5 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? 'Verifying Credentials...'
                  : needsSetup
                  ? 'Create Admin Account & Enter'
                  : 'Sign In to Dashboard'}
              </span>
            </button>
          </form>
        )}

        <p className="mt-6 text-xs text-[#4D6459] text-center">
          Database-backed authentication &amp; RBAC · Risali, Chhattisgarh, India
        </p>
      </div>
    </div>
  );
};

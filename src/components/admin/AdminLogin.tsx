import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { auth, googleAuthProvider } from '../../lib/firebase.ts';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
  onNavigateHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccess,
  onNavigateHome,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Access denied for this account.');
      }
      onSuccess(token);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
            className="text-xs font-semibold text-[#0B4654] hover:text-[#FF6D45] inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Website</span>
          </button>
        </div>

        <h1 className="text-2xl font-semibold text-[#0B4654] tracking-tight">
          Administrator Sign In
        </h1>
        <p className="text-sm text-[#4D6459] mt-2 leading-relaxed">
          Sign in with your authorized Google account to manage fresh produce listings, blog insights, export enquiries, SEO metadata, and website sections.
        </p>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-[12px]">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="dtbtn mt-6 w-full py-3.5 px-5 text-sm font-medium disabled:opacity-60 gap-2.5 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          <span>{loading ? 'Verifying Credentials...' : 'Sign in with Google'}</span>
        </button>

        <p className="mt-6 text-xs text-[#4D6459] text-center">
          Role-based access enforced server-side · Risali, Chhattisgarh, India
        </p>
      </div>
    </div>
  );
};

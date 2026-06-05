'use client';

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/agents');
    } catch { setError('Invalid email or password.'); }
    finally { setLoading(false); }
  };

  const inputStyle = {
    width: '100%', background: '#F2EEE6', border: '1px solid #E2DDD4',
    borderRadius: '0.25rem', padding: '0.875rem 1rem', fontSize: '0.9375rem',
    color: '#1A1714', outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#FAF8F3', display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <nav style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #E2DDD4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.25em', color: '#1A1714' }}>VOICERA</Link>
        <Link href="/signup" style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#7A7470' }}>No account? Sign up →</Link>
      </nav>

      {/* Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '1rem', textTransform: 'uppercase' }}>Welcome back</p>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#1A1714', lineHeight: 1, marginBottom: '2.5rem' }}>Sign in</h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.5rem' }}>EMAIL</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                style={inputStyle}
                onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')}
                placeholder="you@example.com" required
              />
            </div>
            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.5rem' }}>PASSWORD</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                style={inputStyle}
                onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')}
                placeholder="••••••••" required
              />
            </div>

            {error && (
              <p style={{ fontSize: '0.875rem', color: '#C84B31', background: 'rgba(200,75,49,0.07)', padding: '0.75rem 1rem', borderRadius: '0.25rem', border: '1px solid rgba(200,75,49,0.18)' }}>{error}</p>
            )}

            <button
              type="submit" disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: '#1A1714', color: '#FAF8F3', border: 'none', borderRadius: '0.25rem', padding: '0.9375rem', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, fontFamily: 'inherit', marginTop: '0.5rem' }}>
              {loading ? 'Signing in…' : <><span>Sign in</span><ArrowUpRight size={14} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

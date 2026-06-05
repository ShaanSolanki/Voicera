'use client';

import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) await updateProfile(cred.user, { displayName: name });
      router.push('/agents');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg.includes('email-already-in-use') ? 'This email is already registered.' : 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width: '100%', background: '#F2EEE6', border: '1px solid #E2DDD4',
    borderRadius: '0.25rem', padding: '0.875rem 1rem', fontSize: '0.9375rem',
    color: '#1A1714', outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s',
  };
  const focus = (e: React.FocusEvent<HTMLInputElement>) => (e.currentTarget.style.borderColor = '#C84B31');
  const blur = (e: React.FocusEvent<HTMLInputElement>) => (e.currentTarget.style.borderColor = '#E2DDD4');

  return (
    <div style={{ minHeight: '100vh', background: '#FAF8F3', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #E2DDD4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.25em', color: '#1A1714' }}>VOICERA</Link>
        <Link href="/login" style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#7A7470' }}>Have an account? Sign in →</Link>
      </nav>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '1rem', textTransform: 'uppercase' }}>Free account</p>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#1A1714', lineHeight: 1, marginBottom: '2.5rem' }}>Create account</h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { label: 'NAME', value: name, set: setName, type: 'text', placeholder: 'Your name' },
              { label: 'EMAIL', value: email, set: setEmail, type: 'email', placeholder: 'you@example.com' },
              { label: 'PASSWORD', value: password, set: setPassword, type: 'password', placeholder: 'Min. 6 characters' },
            ].map(({ label, value, set, type, placeholder }) => (
              <div key={label}>
                <label style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.5rem' }}>{label}</label>
                <input type={type} value={value} onChange={e => set(e.target.value)} style={inputStyle}
                  onFocus={focus} onBlur={blur} placeholder={placeholder} required={label !== 'NAME'} />
              </div>
            ))}

            {error && (
              <p style={{ fontSize: '0.875rem', color: '#C84B31', background: 'rgba(200,75,49,0.07)', padding: '0.75rem 1rem', borderRadius: '0.25rem', border: '1px solid rgba(200,75,49,0.18)' }}>{error}</p>
            )}

            <button type="submit" disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: '#1A1714', color: '#FAF8F3', border: 'none', borderRadius: '0.25rem', padding: '0.9375rem', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, fontFamily: 'inherit', marginTop: '0.5rem' }}>
              {loading ? 'Creating…' : <><span>Create account</span><ArrowUpRight size={14} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

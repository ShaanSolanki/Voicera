'use client';

import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import VoiceCard from '@/components/VoiceCard';
import { VOICES, LANGUAGES } from '@/lib/voices';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const STEPS = [
  { n: '01', label: 'NAME' },
  { n: '02', label: 'VOICE' },
  { n: '03', label: 'PROMPT' },
];

export default function NewAgentPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [voice, setVoice] = useState('anushka');
  const [language, setLanguage] = useState('en-IN');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);
  if (loading || !user) return null;

  const canNext = step === 0 ? name.trim().length > 0 : step === 1 ? Boolean(voice) : systemPrompt.trim().length > 10;

  const handleNext = async () => {
    setError('');
    if (!canNext) { setError('Please complete this step.'); return; }
    if (step < 2) { setStep(step + 1); return; }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'agents'), {
        userId: user.uid, name: name.trim(), voice, language,
        systemPrompt: systemPrompt.trim(), createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      router.push(`/agents/${ref.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Failed to create agent: ${msg}`);
      setSaving(false);
    }
  };

  const inputBase = {
    width: '100%', background: '#F2EEE6', border: '1px solid #E2DDD4', borderRadius: '0.25rem',
    padding: '0.9375rem 1rem', fontSize: '0.9375rem', color: '#1A1714', outline: 'none',
    fontFamily: 'inherit', transition: 'border-color 0.2s',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, background: '#FAF8F3', padding: '3rem' }}>
        <div style={{ maxWidth: '560px' }}>
          {/* Back */}
          <Link href="/agents" style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.15em', color: '#7A7470', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginBottom: '2.5rem' }}>
            ← AGENTS
          </Link>

          {/* Step indicators */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0', borderTop: '1px solid #E2DDD4', marginBottom: '3rem' }}>
            {STEPS.map(({ n, label }, i) => (
              <div key={n} style={{ flex: 1, padding: '0.875rem 0', borderRight: i < 2 ? '1px solid #E2DDD4' : 'none', borderBottom: i === step ? '2px solid #C84B31' : '2px solid transparent', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: i < step ? '#C84B31' : i === step ? '#1A1714' : '#E2DDD4', display: 'block', marginBottom: '0.125rem' }}>{n}</span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.15em', color: i === step ? '#1A1714' : '#7A7470' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Step content */}
          {step === 0 && (
            <div className="fade-up">
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '0.75rem' }}>01 — NAME</p>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1A1714', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Name your agent</h2>
              <p style={{ fontSize: '0.9rem', color: '#7A7470', marginBottom: '2rem', lineHeight: 1.6 }}>Give your agent a clear, memorable name.</p>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                style={inputBase}
                onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')}
                placeholder="e.g. Support Bot, Sales Assistant…"
                autoFocus onKeyDown={e => e.key === 'Enter' && handleNext()}
              />
            </div>
          )}

          {step === 1 && (
            <div className="fade-up">
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '0.75rem' }}>02 — VOICE</p>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1A1714', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Choose a voice</h2>
              <p style={{ fontSize: '0.9rem', color: '#7A7470', marginBottom: '2rem', lineHeight: 1.6 }}>This character speaks every response your agent generates.</p>
              <div style={{ borderTop: '1px solid #E2DDD4' }}>
                {VOICES.map((v, i) => (
                  <VoiceCard key={v.id} voice={v} index={i} selected={voice === v.id} onSelect={() => setVoice(v.id)} />
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-up">
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '0.75rem' }}>03 — PROMPT</p>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1A1714', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Language & prompt</h2>
              <p style={{ fontSize: '0.9rem', color: '#7A7470', marginBottom: '2rem', lineHeight: 1.6 }}>Set the language and define your agent&apos;s personality.</p>

              {/* Language */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.75rem' }}>LANGUAGE</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {LANGUAGES.map(lang => (
                    <button key={lang.code} type="button" onClick={() => setLanguage(lang.code)}
                      style={{ flex: 1, padding: '0.625rem', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.05em', border: '1px solid', borderRadius: '0.25rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                        borderColor: language === lang.code ? '#C84B31' : '#E2DDD4',
                        background: language === lang.code ? 'rgba(200,75,49,0.07)' : '#F2EEE6',
                        color: language === lang.code ? '#C84B31' : '#7A7470',
                      }}>
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt */}
              <div>
                <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.75rem' }}>SYSTEM PROMPT</label>
                <textarea value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)}
                  rows={8}
                  style={{ ...inputBase, resize: 'none', lineHeight: '1.65' } as React.CSSProperties}
                  onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')}
                  placeholder="You are a friendly customer support agent for Acme Corp. You help users with billing, product questions, and account issues. Be polite, concise, and professional."
                />
                <p style={{ fontSize: '0.6875rem', color: '#E2DDD4', fontWeight: 600, letterSpacing: '0.05em', textAlign: 'right', marginTop: '0.375rem' }}>
                  {systemPrompt.length} CHARS
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#C84B31', background: 'rgba(200,75,49,0.07)', padding: '0.75rem 1rem', borderRadius: '0.25rem', border: '1px solid rgba(200,75,49,0.18)' }}>{error}</p>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2.5rem' }}>
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)}
                style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', color: '#7A7470', background: 'none', border: '1px solid #E2DDD4', borderRadius: '0.25rem', padding: '0.625rem 1.25rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                ← BACK
              </button>
            ) : <div />}
            <button onClick={handleNext} disabled={saving}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#FAF8F3', background: '#1A1714', border: 'none', borderRadius: '0.25rem', padding: '0.75rem 1.5rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1, fontFamily: 'inherit' }}>
              {saving ? 'Creating…' : step === 2 ? 'Create Agent' : 'Continue'} {!saving && <ArrowUpRight size={13} />}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

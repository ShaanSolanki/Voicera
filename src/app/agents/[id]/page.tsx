'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, useParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import VoiceCard from '@/components/VoiceCard';
import TalkWidget from '@/components/TalkWidget';
import { VOICES, LANGUAGES, getVoice } from '@/lib/voices';
import type { Agent } from '@/lib/types';
import { ArrowUpRight, Trash2, Check } from 'lucide-react';
import Link from 'next/link';

export default function AgentPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [agent, setAgent] = useState<Agent | null>(null);
  const [fetching, setFetching] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [name, setName] = useState('');
  const [voice, setVoice] = useState('meera');
  const [language, setLanguage] = useState('hi-IN');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<'talk' | 'settings'>('talk');

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);

  useEffect(() => {
    if (!user || !id) return;
    const load = async () => {
      const snap = await getDoc(doc(db, 'agents', id));
      if (!snap.exists() || snap.data().userId !== user.uid) { setNotFound(true); setFetching(false); return; }
      const data = { id: snap.id, ...snap.data() } as Agent;
      setAgent(data); setName(data.name); setVoice(data.voice); setLanguage(data.language); setSystemPrompt(data.systemPrompt);
      setFetching(false);
    };
    load();
  }, [user, id]);

  const handleSave = async () => {
    if (!agent) return;
    setSaving(true);
    await updateDoc(doc(db, 'agents', agent.id), { name: name.trim(), voice, language, systemPrompt: systemPrompt.trim(), updatedAt: serverTimestamp() });
    setAgent(prev => prev ? { ...prev, name, voice, language, systemPrompt } : prev);
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = async () => {
    if (!agent || !confirm(`Delete "${agent.name}"?`)) return;
    await deleteDoc(doc(db, 'agents', agent.id));
    router.push('/agents');
  };

  if (loading || !user) return null;

  if (fetching) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ flex: 1, background: '#FAF8F3', padding: '3rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '600px' }}>
            {[1, 2].map(i => <div key={i} style={{ height: '16px', background: '#F2EEE6', borderRadius: '2px', width: i === 1 ? '30%' : '50%' }} />)}
          </div>
        </main>
      </div>
    );
  }

  if (notFound) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ flex: 1, background: '#FAF8F3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ fontSize: '0.9375rem', color: '#7A7470', marginBottom: '1rem' }}>Agent not found.</p>
          <Link href="/agents" style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#C84B31', textDecoration: 'none', letterSpacing: '0.1em' }}>← BACK TO AGENTS</Link>
        </main>
      </div>
    );
  }

  const selectedVoice = getVoice(voice);
  const selectedLang = LANGUAGES.find(l => l.code === language);

  const inputBase = {
    width: '100%', background: '#F2EEE6', border: '1px solid #E2DDD4', borderRadius: '0.25rem',
    padding: '0.875rem 1rem', fontSize: '0.9375rem', color: '#1A1714', outline: 'none',
    fontFamily: 'inherit', transition: 'border-color 0.2s',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, background: '#FAF8F3', display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '1.5rem 2.5rem', borderBottom: '1px solid #E2DDD4', flexShrink: 0 }}>
          <Link href="/agents" style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', textDecoration: 'none', display: 'inline-block', marginBottom: '0.625rem' }}>← AGENTS</Link>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1A1714', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '0.25rem' }}>{agent?.name}</h1>
              <p style={{ fontSize: '0.75rem', color: '#7A7470', fontWeight: 500 }}>{selectedVoice?.name} · {selectedLang?.label}</p>
            </div>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0', border: '1px solid #E2DDD4', borderRadius: '0.25rem', overflow: 'hidden' }}>
              {(['talk', 'settings'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: 'pointer', border: 'none', fontFamily: 'inherit', transition: 'all 0.15s',
                    background: tab === t ? '#1A1714' : '#FAF8F3',
                    color: tab === t ? '#FAF8F3' : '#7A7470',
                    borderRight: t === 'talk' ? '1px solid #E2DDD4' : 'none',
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          {tab === 'talk' ? (
            <div style={{ maxWidth: '560px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <TalkWidget agentName={agent?.name ?? ''} voice={voice} language={language} systemPrompt={systemPrompt} />
            </div>
          ) : (
            <div style={{ maxWidth: '560px', padding: '2.5rem' }}>
              {/* Name */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.625rem' }}>AGENT NAME</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} style={inputBase}
                  onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')} />
              </div>

              {/* Voice */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.75rem' }}>VOICE</label>
                <div style={{ borderTop: '1px solid #E2DDD4' }}>
                  {VOICES.map((v, i) => (
                    <VoiceCard key={v.id} voice={v} index={i} selected={voice === v.id} onSelect={() => setVoice(v.id)} />
                  ))}
                </div>
              </div>

              {/* Language */}
              <div style={{ marginBottom: '2rem' }}>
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
              <div style={{ marginBottom: '2.5rem' }}>
                <label style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', display: 'block', marginBottom: '0.75rem' }}>SYSTEM PROMPT</label>
                <textarea value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} rows={8}
                  style={{ ...inputBase, resize: 'none', lineHeight: '1.65' } as React.CSSProperties}
                  onFocus={e => (e.currentTarget.style.borderColor = '#C84B31')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#E2DDD4')} />
                <p style={{ fontSize: '0.6875rem', color: '#E2DDD4', fontWeight: 600, letterSpacing: '0.05em', textAlign: 'right', marginTop: '0.375rem' }}>{systemPrompt.length} CHARS</p>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1.5rem', borderTop: '1px solid #E2DDD4' }}>
                <button onClick={handleDelete}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', color: '#C84B31', background: 'none', border: '1px solid rgba(200,75,49,0.2)', borderRadius: '0.25rem', padding: '0.5rem 1rem', cursor: 'pointer', fontFamily: 'inherit', opacity: 0.7 }}>
                  <Trash2 size={12} /> DELETE
                </button>
                <button onClick={handleSave} disabled={saving}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', background: saved ? 'rgba(34,197,94,0.08)' : '#1A1714', color: saved ? '#16a34a' : '#FAF8F3', border: saved ? '1px solid rgba(34,197,94,0.2)' : 'none', borderRadius: '0.25rem', padding: '0.625rem 1.25rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1, fontFamily: 'inherit' }}>
                  {saved ? <><Check size={12} /> SAVED</> : <><span>{saving ? 'Saving…' : 'Save'}</span>{!saving && <ArrowUpRight size={12} />}</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

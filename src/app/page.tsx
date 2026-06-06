'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const MARQUEE_ITEMS = [
  'SARVAM AI', 'GROQ LLM', 'HINDI', 'ENGLISH', '6 VOICES',
  'INSTANT DEPLOY', 'BROWSER TESTING', 'FIREBASE',
  'SARVAM AI', 'GROQ LLM', 'HINDI', 'ENGLISH', '6 VOICES',
  'INSTANT DEPLOY', 'BROWSER TESTING', 'FIREBASE',
];

const FEATURES = [
  { n: '01', title: 'Choose a voice', body: 'Six distinct characters — Anushka, Manisha, Vidya, Abhilash, Karun, Hitesh. Every voice hand-crafted for a different conversation.' },
  { n: '02', title: 'Write your prompt', body: 'Describe who the agent is, how it behaves, what it knows. Plain language. No config files.' },
  { n: '03', title: 'Talk in your browser', body: 'Click the mic. Speak. Hear the response. Test and iterate without touching a phone line.' },
];

export default function HomePage() {
  return (
    <div style={{ background: '#FAF8F3', minHeight: '100vh' }}>

      {/* ── Nav ── */}
      <nav style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 50, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', background: 'rgba(250,248,243,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #E2DDD4' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.25em', color: '#1A1714' }}>VOICERA</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link href="/login" style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#7A7470', letterSpacing: '0.05em' }}>
            Log in
          </Link>
          <Link href="/signup" style={{ fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.1em', color: '#FAF8F3', background: '#1A1714', padding: '0.5rem 1.25rem', borderRadius: '0.25rem' }}>
            GET STARTED
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ paddingTop: '12rem', paddingBottom: '6rem', paddingLeft: '2rem', paddingRight: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '2rem', textTransform: 'uppercase' }}>
          01 — Voice AI Platform
        </p>

        <h1 style={{ fontSize: 'clamp(3.5rem, 8vw, 7.5rem)', fontWeight: 800, lineHeight: '0.95', letterSpacing: '-0.025em', color: '#1A1714', marginBottom: '2.5rem', maxWidth: '900px' }}>
          Agents that<br />
          <em style={{ fontStyle: 'italic', fontWeight: 300, color: '#C84B31' }}>sound</em>{' '}
          human.
        </h1>

        <p style={{ fontSize: '1.0625rem', fontWeight: 400, color: '#7A7470', maxWidth: '460px', lineHeight: '1.7', marginBottom: '3rem' }}>
          Pick a voice, write a prompt, and speak directly to your agent in the browser. No infra. No phone number. No waiting.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#FAF8F3', background: '#C84B31', padding: '0.875rem 2rem', borderRadius: '0.25rem' }}>
            Build your agent
            <ArrowUpRight size={14} />
          </Link>
          <Link href="/login" style={{ fontSize: '0.8125rem', fontWeight: 500, letterSpacing: '0.05em', color: '#1A1714', borderBottom: '1px solid #1A1714', paddingBottom: '2px' }}>
            Sign in
          </Link>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div style={{ borderTop: '1px solid #E2DDD4', borderBottom: '1px solid #E2DDD4', padding: '0.875rem 0', overflow: 'hidden', background: '#F2EEE6' }}>
        <div className="marquee-track">
          {MARQUEE_ITEMS.map((item, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '1.5rem', paddingRight: '1.5rem', whiteSpace: 'nowrap', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470' }}>
              {item}
              <span style={{ display: 'inline-block', width: '4px', height: '4px', borderRadius: '50%', background: '#C84B31', flexShrink: 0 }} />
            </span>
          ))}
        </div>
      </div>

      {/* ── Features ── */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '7rem 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderTop: '1px solid #E2DDD4' }}>
          {FEATURES.map(({ n, title, body }, i) => (
            <div key={n} style={{ padding: '3rem 2.5rem 3rem', borderRight: i < 2 ? '1px solid #E2DDD4' : 'none', borderBottom: '1px solid #E2DDD4' }}>
              <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#C84B31', display: 'block', marginBottom: '1.5rem' }}>{n}</span>
              <h3 style={{ fontSize: '1.375rem', fontWeight: 700, color: '#1A1714', marginBottom: '1rem', lineHeight: 1.2, letterSpacing: '-0.01em' }}>{title}</h3>
              <p style={{ fontSize: '0.9375rem', color: '#7A7470', lineHeight: '1.65' }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo preview ── */}
      <section style={{ maxWidth: '680px', margin: '0 auto', padding: '0 2rem 8rem' }}>
        <div style={{ border: '1px solid #E2DDD4', borderRadius: '0.75rem', overflow: 'hidden', background: '#FFFFFF' }}>
          <div style={{ borderBottom: '1px solid #E2DDD4', padding: '0.875rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FAF8F3' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E2DDD4' }} />
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E2DDD4' }} />
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E2DDD4' }} />
            <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#7A7470', letterSpacing: '0.05em' }}>Support Bot · Anushka · English</span>
          </div>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#F2EEE6', border: '1px solid #E2DDD4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, color: '#7A7470', flexShrink: 0 }}>M</div>
              <div style={{ padding: '0.75rem 1rem', borderRadius: '0 0.75rem 0.75rem 0.75rem', background: '#F2EEE6', border: '1px solid #E2DDD4', fontSize: '0.875rem', color: '#1A1714', lineHeight: 1.5 }}>
                Namaste! Main aapki kaise madad kar sakti hoon?
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ padding: '0.75rem 1rem', borderRadius: '0.75rem 0 0.75rem 0.75rem', background: '#C84B31', fontSize: '0.875rem', color: '#FAF8F3', lineHeight: 1.5, maxWidth: '70%' }}>
                I need help with my order status.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#F2EEE6', border: '1px solid #E2DDD4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, color: '#7A7470', flexShrink: 0 }}>M</div>
              <div style={{ padding: '0.75rem 1rem', borderRadius: '0 0.75rem 0.75rem 0.75rem', background: '#F2EEE6', border: '1px solid #E2DDD4', fontSize: '0.875rem', color: '#1A1714', lineHeight: 1.5 }}>
                Sure! Please share your order ID and I&apos;ll look it up right away.
              </div>
            </div>

            {/* Mic */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', paddingTop: '0.75rem' }}>
              <button style={{ width: '52px', height: '52px', borderRadius: '50%', background: '#1A1714', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FAF8F3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="23"/>
                  <line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
              </button>
              <span style={{ fontSize: '0.6875rem', color: '#7A7470', letterSpacing: '0.05em' }}>Click to speak</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ borderTop: '1px solid #E2DDD4', padding: '6rem 2rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '1.5rem', textTransform: 'uppercase' }}>
          02 — Start Now
        </p>
        <h2 style={{ fontSize: 'clamp(2.5rem,5vw,4.5rem)', fontWeight: 800, color: '#1A1714', lineHeight: '1', letterSpacing: '-0.025em', marginBottom: '2.5rem' }}>
          Your first agent is<br />two minutes away.
        </h2>
        <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#FAF8F3', background: '#C84B31', padding: '1rem 2.5rem', borderRadius: '0.25rem' }}>
          Create free account
          <ArrowUpRight size={14} />
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid #E2DDD4', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.2em', color: '#7A7470' }}>VOICERA</span>
        <span style={{ fontSize: '0.75rem', color: '#7A7470' }}>© 2025</span>
      </footer>
    </div>
  );
}

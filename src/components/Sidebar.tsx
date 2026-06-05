'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const isAgents = pathname === '/agents' || (pathname.startsWith('/agents') && !pathname.startsWith('/agents/new'));
  const isNew = pathname === '/agents/new';

  return (
    <aside style={{ width: '200px', minHeight: '100vh', flexShrink: 0, background: '#FAF8F3', borderRight: '1px solid #E2DDD4', display: 'flex', flexDirection: 'column' }}>
      {/* Logo */}
      <div style={{ padding: '1.5rem 1.5rem', borderBottom: '1px solid #E2DDD4' }}>
        <Link href="/agents" style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.3em', color: '#1A1714', textDecoration: 'none' }}>
          VOICERA
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0' }}>
        {[
          { href: '/agents', label: 'AGENTS', active: isAgents },
          { href: '/agents/new', label: 'NEW AGENT', active: isNew },
        ].map(({ href, label, active }) => (
          <Link key={href} href={href}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.625rem',
              padding: '0.75rem 1.5rem', fontSize: '0.6875rem', fontWeight: 700,
              letterSpacing: '0.2em', textDecoration: 'none',
              color: active ? '#C84B31' : '#7A7470',
              borderLeft: active ? '2px solid #C84B31' : '2px solid transparent',
              background: active ? 'rgba(200,75,49,0.05)' : 'transparent',
              transition: 'all 0.15s',
            }}>
            {label}
          </Link>
        ))}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '1rem 0', borderTop: '1px solid #E2DDD4' }}>
        <button onClick={handleSignOut}
          style={{ display: 'block', width: '100%', padding: '0.75rem 1.5rem', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.2em', color: '#7A7470', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}>
          SIGN OUT
        </button>
      </div>
    </aside>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import AgentCard from '@/components/AgentCard';
import type { Agent } from '@/lib/types';
import { ArrowUpRight } from 'lucide-react';

export default function AgentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const q = query(collection(db, 'agents'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setAgents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Agent)));
      setFetching(false);
    };
    load();
  }, [user]);

  if (loading || !user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, background: '#FAF8F3', padding: '3rem 3rem' }}>
        <div style={{ maxWidth: '680px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#C84B31', marginBottom: '0.5rem' }}>YOUR WORKSPACE</p>
              <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#1A1714', letterSpacing: '-0.025em', lineHeight: 1 }}>Agents</h1>
            </div>
            <Link href="/agents/new"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#FAF8F3', background: '#1A1714', padding: '0.625rem 1.25rem', borderRadius: '0.25rem', textDecoration: 'none' }}>
              New Agent <ArrowUpRight size={12} />
            </Link>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid #E2DDD4', marginBottom: '0' }} />

          {/* Content */}
          {fetching ? (
            <div>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '1.5rem', padding: '1.5rem 0', borderBottom: '1px solid #E2DDD4' }}>
                  <div style={{ width: '24px', height: '10px', background: '#F2EEE6', borderRadius: '2px', marginTop: '4px' }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ height: '16px', background: '#F2EEE6', borderRadius: '2px', width: '40%' }} />
                    <div style={{ height: '12px', background: '#F2EEE6', borderRadius: '2px', width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : agents.length === 0 ? (
            <div style={{ padding: '5rem 0', textAlign: 'center' }}>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.3em', color: '#E2DDD4', marginBottom: '1rem' }}>EMPTY</p>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1A1714', marginBottom: '0.625rem' }}>No agents yet</h2>
              <p style={{ fontSize: '0.9375rem', color: '#7A7470', marginBottom: '2rem' }}>Create your first voice agent and start talking.</p>
              <Link href="/agents/new"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#FAF8F3', background: '#C84B31', padding: '0.75rem 1.5rem', borderRadius: '0.25rem', textDecoration: 'none' }}>
                Create Agent <ArrowUpRight size={12} />
              </Link>
            </div>
          ) : (
            <div>
              {agents.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} />
              ))}
              <p style={{ fontSize: '0.75rem', color: '#E2DDD4', fontWeight: 600, letterSpacing: '0.1em', paddingTop: '1.5rem' }}>
                {agents.length} {agents.length === 1 ? 'AGENT' : 'AGENTS'}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

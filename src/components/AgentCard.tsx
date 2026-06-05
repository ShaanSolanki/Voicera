import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Agent } from '@/lib/types';
import { getVoice, LANGUAGES } from '@/lib/voices';

export default function AgentCard({ agent, index }: { agent: Agent; index: number }) {
  const voice = getVoice(agent.voice);
  const lang = LANGUAGES.find((l) => l.code === agent.language);
  const num = String(index + 1).padStart(2, '0');

  return (
    <Link href={`/agents/${agent.id}`}
      style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', padding: '1.5rem 0', borderBottom: '1px solid #E2DDD4', textDecoration: 'none', color: 'inherit', position: 'relative' }}
      className="group">

      {/* Number */}
      <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: '#C84B31', paddingTop: '0.25rem', flexShrink: 0, width: '24px' }}>
        {num}
      </span>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1A1714', marginBottom: '0.3rem', letterSpacing: '-0.01em' }}>
          {agent.name}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: agent.systemPrompt ? '0.625rem' : 0 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#7A7470', letterSpacing: '0.05em' }}>
            {voice?.name ?? agent.voice}
          </span>
          <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: '#E2DDD4', display: 'inline-block' }} />
          <span style={{ fontSize: '0.75rem', color: '#7A7470' }}>{lang?.label ?? agent.language}</span>
        </div>
        {agent.systemPrompt && (
          <p style={{ fontSize: '0.875rem', color: '#7A7470', lineHeight: 1.55, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>
            {agent.systemPrompt}
          </p>
        )}
      </div>

      {/* Arrow */}
      <ArrowUpRight size={16} style={{ color: '#E2DDD4', flexShrink: 0, marginTop: '0.25rem', transition: 'color 0.15s' }} />
    </Link>
  );
}

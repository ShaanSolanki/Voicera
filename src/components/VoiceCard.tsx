import type { Voice } from '@/lib/types';

interface VoiceCardProps {
  voice: Voice;
  index: number;
  selected: boolean;
  onSelect: () => void;
}

export default function VoiceCard({ voice, index, selected, onSelect }: VoiceCardProps) {
  const num = String(index + 1).padStart(2, '0');

  return (
    <button type="button" onClick={onSelect}
      style={{
        display: 'flex', alignItems: 'center', gap: '1.25rem', width: '100%',
        padding: '1.125rem 0', background: 'none',
        border: 'none', borderBottom: '1px solid #E2DDD4', cursor: 'pointer',
        textAlign: 'left', fontFamily: 'inherit',
        transition: 'background 0.15s',
        paddingLeft: selected ? '0.75rem' : '0',
        paddingRight: '0',
        borderLeft: selected ? '2px solid #C84B31' : '2px solid transparent',
      }}>

      <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: selected ? '#C84B31' : '#E2DDD4', width: '24px', flexShrink: 0, transition: 'color 0.15s' }}>
        {num}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.2rem' }}>
          <span style={{ fontSize: '1rem', fontWeight: 700, color: '#1A1714', letterSpacing: '-0.01em' }}>
            {voice.name}
          </span>
          <span style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.1em', color: voice.gender === 'Female' ? '#9B6B8A' : '#5B7BA8' }}>
            {voice.gender.toUpperCase()}
          </span>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#7A7470', lineHeight: 1.4 }}>
          {voice.description} · {voice.useCase}
        </p>
      </div>

      {/* Selected indicator */}
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: selected ? '#C84B31' : '#E2DDD4', flexShrink: 0, transition: 'background 0.15s' }} />
    </button>
  );
}

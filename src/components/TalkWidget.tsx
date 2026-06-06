'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2, Radio } from 'lucide-react';
import type { Message } from '@/lib/types';

interface TalkWidgetProps {
  agentName: string;
  voice: string;
  language: string;
  systemPrompt: string;
}

type Status = 'idle' | 'recording' | 'processing' | 'speaking';

export default function TalkWidget({ agentName, voice, language, systemPrompt }: TalkWidgetProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef(false);
  const messagesRef = useRef<Message[]>([]);
  const vadRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { liveRef.current = live; }, [live]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const stopVAD = () => {
    if (vadRef.current) { clearInterval(vadRef.current); vadRef.current = null; }
  };

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      // VAD — auto-stop after 2s silence following speech
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      let speechDetected = false;
      let silenceStart = 0;

      vadRef.current = setInterval(() => {
        analyser.getByteFrequencyData(freqData);
        const avg = freqData.reduce((a, b) => a + b, 0) / freqData.length;
        if (avg > 12) {
          speechDetected = true;
          silenceStart = 0;
        } else if (speechDetected) {
          if (!silenceStart) silenceStart = Date.now();
          if (Date.now() - silenceStart > 1800) {
            stopVAD();
            recorder.stop();
          }
        }
      }, 80);

      recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        stopVAD();
        stream.getTracks().forEach(t => t.stop());
        audioCtx.close();
        processAudio(chunksRef.current, mimeType);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setStatus('recording');
    } catch {
      setError('Microphone access denied. Please allow mic and try again.');
    }
  };

  const stopRecording = () => {
    stopVAD();
    mediaRecorderRef.current?.stop();
  };

  const processAudio = async (chunks: BlobPart[], mimeType: string) => {
    setStatus('processing');
    try {
      // STT
      const blob = new Blob(chunks, { type: mimeType });
      const fd = new FormData();
      fd.append('file', blob, 'audio.webm');
      fd.append('language', language);

      const sttRes = await fetch('/api/transcribe', { method: 'POST', body: fd });
      const { transcript, error: e1 } = await sttRes.json();
      if (e1 || !transcript?.trim()) {
        setError(e1 ?? 'Could not hear you. Try again.');
        setStatus('idle');
        if (liveRef.current) startRecording();
        return;
      }

      const userMsg: Message = { role: 'user', content: transcript };
      const history = [...messagesRef.current, userMsg];
      setMessages(history);

      // LLM
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, systemPrompt, language, agentName }),
      });
      const { response, error: e2 } = await chatRes.json();
      if (e2 || !response) {
        setError(e2 ?? 'Agent failed to respond.');
        setStatus('idle');
        return;
      }

      const fullHistory = [...history, { role: 'assistant' as const, content: response }];
      setMessages(fullHistory);

      // TTS
      setStatus('speaking');
      const ttsRes = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: response, voice, language }),
      });
      const { audios, error: e3 } = await ttsRes.json();
      if (e3 || !audios?.length) {
        setError(e3 ?? 'Voice failed. Check TTS key.');
        setStatus('idle');
        return;
      }

      const playNext = (queue: string[]) => {
        if (!queue.length) {
          if (liveRef.current) startRecording();
          else setStatus('idle');
          return;
        }
        try {
          const bytes = Uint8Array.from(atob(queue[0]), c => c.charCodeAt(0));
          const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
          const el = new Audio(url);
          el.onended = () => { URL.revokeObjectURL(url); playNext(queue.slice(1)); };
          el.onerror = () => { URL.revokeObjectURL(url); playNext(queue.slice(1)); };
          el.play().catch(() => playNext(queue.slice(1)));
        } catch { playNext(queue.slice(1)); }
      };
      playNext(audios);

    } catch (e) {
      setError(String(e));
      setStatus('idle');
    }
  };

  const toggleRecording = () => {
    if (status === 'recording') { stopRecording(); return; }
    if (status === 'idle') startRecording();
  };

  const toggleLive = () => {
    const next = !live;
    setLive(next);
    liveRef.current = next;
    if (next && status === 'idle') startRecording();
    if (!next && status === 'recording') stopRecording();
  };

  const canRecord = status === 'idle' || status === 'recording';
  const initial = (agentName || 'A')[0].toUpperCase();

  const statusLabel: Record<Status, string> = {
    idle: live ? 'LIVE — WAITING…' : messages.length === 0 ? 'CLICK TO SPEAK' : 'CLICK TO CONTINUE',
    recording: live ? '● LISTENING — STOP SPEAKING TO SEND' : 'LISTENING — CLICK TO SEND',
    processing: 'THINKING…',
    speaking: 'SPEAKING…',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FAF8F3' }}>
      {/* Agent bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1.125rem 1.5rem', borderBottom: '1px solid #E2DDD4', background: '#FAF8F3' }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, color: '#FAF8F3', letterSpacing: '0.05em', flexShrink: 0 }}>
          {initial}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1A1714', letterSpacing: '-0.01em' }}>{agentName}</p>
          <p style={{ fontSize: '0.625rem', fontWeight: 600, letterSpacing: '0.2em', color: '#C84B31' }}>
            {status === 'recording' ? '● REC' : status === 'speaking' ? '◎ SPEAKING' : status === 'processing' ? '⟳ THINKING' : '○ READY'}
          </p>
        </div>
        <button onClick={toggleLive}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.15em',
            padding: '0.375rem 0.75rem', borderRadius: '0.25rem', border: '1px solid',
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
            borderColor: live ? '#C84B31' : '#E2DDD4',
            background: live ? 'rgba(200,75,49,0.08)' : '#F2EEE6',
            color: live ? '#C84B31' : '#7A7470',
          }}>
          <Radio size={10} />
          {live ? 'END LIVE' : 'GO LIVE'}
        </button>
      </div>

      {/* Conversation */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 0 }}>
        {messages.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1px solid #E2DDD4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: '#F2EEE6' }}>
              <Mic size={18} style={{ color: '#7A7470' }} />
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1A1714', marginBottom: '0.25rem' }}>Start the conversation</p>
            <p style={{ fontSize: '0.8125rem', color: '#7A7470' }}>GO LIVE for hands-free — mic auto-stops when you pause</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className="fade-up" style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.15em', color: '#7A7470', marginBottom: '0.375rem', paddingLeft: '0.25rem' }}>
                {agentName.toUpperCase()}
              </span>
            )}
            <div style={{
              maxWidth: '78%', padding: '0.75rem 1rem', lineHeight: 1.55, fontSize: '0.9375rem',
              borderRadius: msg.role === 'user' ? '0.75rem 0.125rem 0.75rem 0.75rem' : '0.125rem 0.75rem 0.75rem 0.75rem',
              background: msg.role === 'user' ? '#C84B31' : '#F2EEE6',
              color: msg.role === 'user' ? '#FAF8F3' : '#1A1714',
              border: msg.role === 'user' ? 'none' : '1px solid #E2DDD4',
            }}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.15em', color: '#7A7470', marginTop: '0.375rem', paddingRight: '0.25rem' }}>
                YOU
              </span>
            )}
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      {/* Error */}
      {error && (
        <div style={{ margin: '0 1.5rem 0.75rem', padding: '0.75rem 1rem', background: 'rgba(200,75,49,0.07)', border: '1px solid rgba(200,75,49,0.2)', borderRadius: '0.25rem', fontSize: '0.8125rem', color: '#C84B31' }}>
          {error}
        </div>
      )}

      {/* Mic */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.625rem', padding: '1.5rem', borderTop: '1px solid #E2DDD4' }}>
        <button onClick={toggleRecording} disabled={!canRecord}
          style={{
            width: '60px', height: '60px', borderRadius: '50%', border: 'none',
            cursor: canRecord ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
            background: status === 'recording' ? '#C84B31' : !canRecord ? '#F2EEE6' : '#1A1714',
            boxShadow: status === 'recording' ? '0 0 0 6px rgba(200,75,49,0.15), 0 0 0 12px rgba(200,75,49,0.07)' : 'none',
          }}>
          {status === 'processing'
            ? <Loader2 size={20} style={{ color: '#7A7470', animation: 'spin 1s linear infinite' }} />
            : status === 'recording'
            ? <MicOff size={20} style={{ color: '#FAF8F3' }} />
            : status === 'speaking'
            ? <Mic size={20} style={{ color: '#7A7470' }} />
            : <Mic size={20} style={{ color: '#FAF8F3' }} />}
        </button>
        <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.2em', color: status === 'recording' ? '#C84B31' : '#7A7470' }}>
          {statusLabel[status]}
        </span>
      </div>
    </div>
  );
}

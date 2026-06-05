import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Voicera — AI Voice Agents',
  description: 'Build voice agents that sound human. Choose a voice, write a prompt, go live.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

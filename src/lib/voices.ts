import type { Voice } from './types';

export const VOICES: Voice[] = [
  {
    id: 'anushka',
    name: 'Anushka',
    gender: 'Female',
    description: 'Warm & conversational',
    useCase: 'Customer Support',
  },
  {
    id: 'priya',
    name: 'Priya',
    gender: 'Female',
    description: 'Clear & professional',
    useCase: 'Business',
  },
  {
    id: 'kavya',
    name: 'Kavya',
    gender: 'Female',
    description: 'Friendly & energetic',
    useCase: 'Sales',
  },
  {
    id: 'rahul',
    name: 'Rahul',
    gender: 'Male',
    description: 'Deep & authoritative',
    useCase: 'Announcements',
  },
  {
    id: 'amit',
    name: 'Amit',
    gender: 'Male',
    description: 'Calm & reassuring',
    useCase: 'Healthcare',
  },
  {
    id: 'aditya',
    name: 'Aditya',
    gender: 'Male',
    description: 'Precise & formal',
    useCase: 'Finance',
  },
];

export const LANGUAGES = [
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'en-IN', label: 'English (India)' },
];

export function getVoice(id: string): Voice | undefined {
  return VOICES.find((v) => v.id === id);
}

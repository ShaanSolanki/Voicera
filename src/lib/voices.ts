import type { Voice } from './types';

// IDs MUST be valid Sarvam bulbul:v2 speaker names, otherwise Sarvam silently
// falls back to its default (female) voice — which breaks voice gender.
// Female: anushka, manisha, vidya, arya  |  Male: abhilash, karun, hitesh
export const VOICES: Voice[] = [
  {
    id: 'anushka',
    name: 'Anushka',
    gender: 'Female',
    description: 'Warm & conversational',
    useCase: 'Customer Support',
  },
  {
    id: 'manisha',
    name: 'Manisha',
    gender: 'Female',
    description: 'Clear & professional',
    useCase: 'Business',
  },
  {
    id: 'vidya',
    name: 'Vidya',
    gender: 'Female',
    description: 'Friendly & energetic',
    useCase: 'Sales',
  },
  {
    id: 'abhilash',
    name: 'Abhilash',
    gender: 'Male',
    description: 'Deep & authoritative',
    useCase: 'Announcements',
  },
  {
    id: 'karun',
    name: 'Karun',
    gender: 'Male',
    description: 'Calm & reassuring',
    useCase: 'Healthcare',
  },
  {
    id: 'hitesh',
    name: 'Hitesh',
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

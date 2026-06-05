export interface Agent {
  id: string;
  userId: string;
  name: string;
  voice: string;
  language: string;
  systemPrompt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Voice {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  description: string;
  useCase: string;
}

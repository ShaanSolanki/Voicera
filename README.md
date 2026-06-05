# Voicera — AI Voice Agent Platform

An ElevenLabs-style platform to build and test AI voice agents in the browser.
Choose a voice, write a system prompt, and start talking — no phone number required.

---

## What it does

1. **Sign up / Log in** with email + password (Firebase Auth)
2. **Create an Agent** — give it a name, pick one of 6 voices, choose Hindi or English, and write a system prompt
3. **Talk to it** directly in the browser — click the mic button, speak, hear the AI respond
4. **Edit or delete** the agent anytime from the Settings tab

The voice pipeline is: browser audio → Sarvam STT → Groq LLM → Sarvam TTS → browser playback.

---

## Pages

| Route | What it does |
|-------|-------------|
| `/` | Landing page |
| `/signup` | Create account |
| `/login` | Sign in |
| `/agents` | List of your agents |
| `/agents/new` | Create a new agent (4-step form) |
| `/agents/[id]` | Agent detail — Talk tab + Settings tab |

---

## Voices

| ID | Name | Gender | Best for |
|----|------|--------|----------|
| `meera` | Meera | Female | Customer support |
| `pavithra` | Pavithra | Female | Business calls |
| `maitreyi` | Maitreyi | Female | Sales |
| `arvind` | Arvind | Male | Announcements |
| `amol` | Amol | Male | Healthcare |
| `amartya` | Amartya | Male | Finance |

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Frontend | Next.js 15 (App Router) + Tailwind CSS |
| Auth + DB | Firebase (Auth + Firestore) |
| STT | Sarvam AI — `saarika:v2` |
| TTS | Sarvam AI — `bulbul:v1` |
| LLM | Groq — `llama-3.3-70b-versatile` |
| Voice pipeline | Browser MediaRecorder → Next.js API routes |

Everything runs inside Next.js — no separate worker process needed.

---

## Project structure

```
src/
├── app/
│   ├── page.tsx                  # Landing
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── dashboard/page.tsx        # Redirects to /agents
│   ├── agents/
│   │   ├── page.tsx              # Agent list
│   │   ├── new/page.tsx          # Create agent (4-step)
│   │   └── [id]/page.tsx         # Talk + Settings
│   └── api/
│       ├── transcribe/route.ts   # Sarvam STT proxy
│       ├── chat/route.ts         # Groq LLM proxy
│       └── speak/route.ts        # Sarvam TTS proxy
├── components/
│   ├── Sidebar.tsx
│   ├── AgentCard.tsx
│   ├── VoiceCard.tsx
│   └── TalkWidget.tsx            # Core voice conversation UI
├── hooks/
│   └── useAuth.ts
└── lib/
    ├── firebase.ts
    ├── voices.ts
    ├── types.ts
    └── cn.ts
```

---

## Setup

### 1. Install dependencies

```bash
cd automations/Voicera
npm install
```

### 2. Create `.env.local`

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

**Firebase** — [console.firebase.google.com](https://console.firebase.google.com)
- Create a project
- Enable **Authentication** → Email/Password
- Enable **Firestore Database**
- Go to Project Settings → Your apps → Web → copy the config values

**Sarvam AI** — [app.sarvam.ai](https://app.sarvam.ai)
- Sign up and get your API subscription key

**Groq** — [console.groq.com](https://console.groq.com)
- Sign up and create an API key

### 3. Set Firestore security rules

In Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /agents/{agentId} {
      allow read, update, delete: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## How the voice conversation works

1. User clicks the mic button → browser requests microphone access
2. `MediaRecorder` captures audio (webm/ogg)
3. Audio blob sent to `/api/transcribe` → Sarvam STT returns text
4. Text + conversation history + system prompt sent to `/api/chat` → Groq returns response
5. Response text sent to `/api/speak` → Sarvam TTS returns base64 WAV
6. Browser decodes and plays the WAV audio
7. Conversation history accumulates for multi-turn context

---

## Data model (Firestore)

```
agents/{agentId}
  userId        string
  name          string
  voice         string   ("meera" | "pavithra" | "maitreyi" | "arvind" | "amol" | "amartya")
  language      string   ("hi-IN" | "en-IN")
  systemPrompt  string
  createdAt     timestamp
  updatedAt     timestamp
```

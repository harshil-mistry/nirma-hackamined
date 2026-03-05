# 🎤 VoiceEats — AI Voice Ordering System

> Order food with your voice. Powered by Deepgram + Groq + Next.js.

Built for **Nirma HackedMind Hackathon** 🚀

---

## ✨ Features

- 🎙️ **Voice Ordering** — Speak your order naturally, AI extracts it into a structured list
- 🤖 **Deepgram STT** — Accurate speech-to-text transcription
- 🧠 **Groq LLM** — Instantly parses your spoken order into menu items + quantities
- 🍽️ **Menu Management** — Full CRUD admin interface to manage dishes
- 📊 **Dashboard** — Revenue & order charts for the past 7 days
- 🔐 **Admin Auth** — Simple cookie-based login to protect the admin panel
- 🗄️ **SQLite + Prisma** — Zero-config local database, works out of the box

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | JavaScript |
| Styling | Tailwind CSS |
| Database | SQLite via Prisma ORM |
| STT | Deepgram (`nova-2`) |
| LLM | Groq (`llama-3.3-70b`) |
| Charts | Recharts |

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/harshil-mistry/nirma-hackamined.git
cd nirma-hackamined
npm install
```

### 2. Set up environment variables
Rename `.env.example` to `.env` (or edit `.env`) and fill in your keys:

```env
DATABASE_URL="file:./prisma/dev.db"

ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123"

DEEPGRAM_API_KEY="your_deepgram_api_key"
GROQ_API_KEY="your_groq_api_key"
```

> Get a free Deepgram key at [deepgram.com](https://deepgram.com) · Get a free Groq key at [console.groq.com](https://console.groq.com)

### 3. Set up the database
```bash
npx prisma db push
```

### 4. Run it
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📱 Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/order` | 🎤 Public voice ordering interface |
| `/login` | Admin login |
| `/admin/dashboard` | 📊 Revenue & order charts |
| `/admin/menu` | 🍽️ Add / Edit / Delete menu items |

---

## 🎯 How Voice Ordering Works

```
User speaks → MediaRecorder captures audio
    → Deepgram transcribes to text
        → Groq LLM extracts order items from transcript
            → User confirms → saved to SQLite DB ✅
```

---

## 📦 Useful Scripts

```bash
npm run dev          # Start dev server
npx prisma db push   # Sync DB schema
npx prisma studio    # Visual database browser
```

---

<p align="center">Made with ❤️ for Nirma HackedMind 2026</p>

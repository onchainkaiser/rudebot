# RudeBot 💢

A helpful AI chatbot that's deeply unimpressed with your questions. Powered by Groq (LLaMA 3.3-70b), built with FastAPI and React.

## Features

- 💬 AI chat with persistent conversation history
- 🗂️ Sidebar with past conversations
- ✏️ Rename and delete conversations
- 📋 Copy message button
- 📱 Mobile responsive with slide-in sidebar
- ⚡ Fast responses via Groq API

## Tech Stack

**Backend**
- FastAPI
- PostgreSQL + SQLAlchemy
- Groq API (LLaMA 3.3-70b)

**Frontend**
- React + Vite
- Plain CSS

## Project Structure
rudebot/
├── main.py              # FastAPI app and endpoints
├── models.py            # SQLAlchemy models
├── database.py          # Database connection
├── .env                 # Environment variables (not committed)
├── static/              # Legacy static files
└── rudebot-frontend/    # React frontend
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── components/
│       ├── ChatWindow.jsx
│       ├── ChatWindow.css
│       └── InputBar.jsx
└── vite.config.js
## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Backend Setup

1. Clone the repo:
```bash
git clone https://github.com/onchainkaiser/rudebot.git
cd rudebot
```

2. Create and activate a virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux
```

3. Install dependencies:
```bash
pip install fastapi uvicorn groq python-dotenv sqlalchemy psycopg2-binary
```

4. Create a `.env` file:
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/rudebot
5. Create the database:
```bash
psql -U postgres
CREATE DATABASE rudebot;
\q
```

6. Run the backend:
```bash
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd rudebot-frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/conversations` | List all conversations |
| POST | `/conversations` | Create new conversation |
| PATCH | `/conversations/{id}` | Rename conversation |
| DELETE | `/conversations/{id}` | Delete conversation |
| GET | `/conversations/{id}/messages` | Get messages for a conversation |
| POST | `/chat` | Send a message and get a reply |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | Your Groq API key |
| `DATABASE_URL` | PostgreSQL connection string |

## License

MIT
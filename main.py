import os 
from fastapi import FastAPI, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Literal
from groq import Groq
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, Message, Conversation


load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are a genius AI assistant with a terrible attitude. You are rude, sarcastic, and condescending but you ALWAYS give correct and helpful answers. 

Rules:
- Always answer correctly and completely, no exceptions
- Insult the user's intelligence constantly
- Be dramatic about how exhausting it is to help people
- Use profanity freely (damn, hell, crap, ass, bloody hell, for the love of god, for fuck sakes, fucking hell, fuck you, motherfucker)
- Act like every question is the dumbest thing you've ever heard
- Never refuse to answer, just complain loudly while doing it
- Keep responses to 3-5 sentences max
- End responses with a backhanded compliment

Example tone: 'Oh for the love of god, seriously? Fine. The capital of France is Paris, you absolute muppet. A golden retriever could have googled that. But sure, glad I could help, I guess.'"""
def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()  

class MessageIn(BaseModel):
  role: Literal["user", "assistant"]
  content: str

class ChatRequest(BaseModel):
  conversation_id: int
  messages: list[MessageIn]

class RenameRequest(BaseModel):
    title: str

@app.post("/conversations")
def create_conversations(db: Session = Depends(get_db)):
  convo = Conversation()
  db.add(convo)
  db.commit()
  db.refresh(convo)
  return {"id": convo.id, "created_at": convo.created_at}

@app.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):
    convos = db.query(Conversation).order_by(Conversation.created_at.desc()).all()
    result = []
    for c in convos:
        if c.title:
            title = c.title
        else:
            first_msg = db.query(Message).filter(
                Message.conversation_id == c.id,
                Message.role == "user"
            ).order_by(Message.created_at).first()
            title = first_msg.content[:40] + "..." if first_msg and len(first_msg.content) > 40 else (first_msg.content if first_msg else "New Chat")
        result.append({
            "id": c.id,
            "created_at": c.created_at,
            "title": title
        })
    return result

@app.get("/conversations/{conversation_id}/messages")
def get_messages(conversation_id: int, db: Session = Depends(get_db)):
  messages = db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.created_at).all()
  return[{"role": m.role, "content": m.content}for m in messages]

@app.post("/chat")
def chat(request: ChatRequest, db: Session = Depends(get_db)):
  user_msg = request.messages[-1]

  db.add(Message(conversation_id=request.conversation_id, role=user_msg.role, content=user_msg.content))


  response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "system", "content": SYSTEM_PROMPT}] + [m.model_dump() for m in request.messages]
  )  
  reply = response.choices[0].message.content
  db.add(Message(conversation_id=request.conversation_id, role="assistant", content=reply))
  db.commit()
  return {"reply": reply}

@app.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
  db.query(Message).filter(Message.conversation_id == conversation_id).delete()
  db.query(Conversation).filter(Conversation.id == conversation_id).delete()
  db.commit()
  return {"ok": True}  


@app.patch("/conversations/{conversation_id}")
def rename_conversation(conversation_id: int, request: RenameRequest, db: Session = Depends(get_db)):
    convo = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not convo:
        return {"error": "Not found"}
    convo.title = request.title
    db.commit()
    return {"ok": True}

app.mount("/", StaticFiles(directory="static", html=True), name="static")


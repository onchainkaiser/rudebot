import { useState, useEffect } from "react"
import ChatWindow from "./components/ChatWindow"
import InputBar from "./components/InputBar"
import "./index.css"

export default function App() {
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState("")

  useEffect(() => {
    fetchConversations()
  }, [])

  async function fetchConversations() {
    const res = await fetch("/conversations")
    const data = await res.json()
    setConversations(data)
  }

  async function newChat() {
    const res = await fetch("/conversations", { method: "POST" })
    const data = await res.json()
    setActiveId(data.id)
    setMessages([])
    setSidebarOpen(false)
    fetchConversations()
  }

  async function loadConversation(id) {
    setActiveId(id)
    const res = await fetch(`/conversations/${id}/messages`)
    const data = await res.json()
    setMessages(data)
    setSidebarOpen(false)
  }

  async function deleteConversation(id) {
    await fetch(`/conversations/${id}`, { method: "DELETE" })
    if (activeId === id) {
      setActiveId(null)
      setMessages([])
    }
    fetchConversations()
  }

  async function renameConversation(id, title) {
    await fetch(`/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    })
    setEditingId(null)
    fetchConversations()
  }

  async function sendMessage(text) {
    if (!activeId) return
    const newMessages = [...messages, { role: "user", content: text }]
    setMessages(newMessages)
    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation_id: activeId, messages: newMessages })
      })

      if (!res.ok) throw new Error("Server error")

      const data = await res.json()
      setMessages([...newMessages, { role: "assistant", content: data.reply }])
    } catch (err) {
      setError("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div
        className={`sidebar-overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />
      <div className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h1>RudeBot 💢</h1>
          <button className="new-chat-btn" onClick={newChat}>+ New Chat</button>
        </div>
        <div className="sidebar-list">
          {conversations.length === 0 && (
            <p className="no-chats">No chats yet.</p>
          )}
          {conversations.map(c => (
            <div
              key={c.id}
              className={`convo-item ${c.id === activeId ? "active" : ""}`}
              onClick={() => { loadConversation(c.id); setSidebarOpen(false) }}
            >
              <div className="convo-item-top">
                {editingId === c.id
                  ? <input
                      className="rename-input"
                      value={editingTitle}
                      onChange={e => setEditingTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter") renameConversation(c.id, editingTitle)
                        if (e.key === "Escape") setEditingId(null)
                      }}
                      onBlur={() => renameConversation(c.id, editingTitle)}
                      autoFocus
                      onClick={e => e.stopPropagation()}
                    />
                  : <div
                      className="convo-title"
                      onDoubleClick={e => {
                        e.stopPropagation()
                        setEditingId(c.id)
                        setEditingTitle(c.title)
                      }}
                    >{c.title}</div>
                }
                <button
                  className="delete-btn"
                  onClick={e => { e.stopPropagation(); deleteConversation(c.id) }}
                >🗑</button>
              </div>
              <div className="convo-date">
                {new Date(c.created_at).toLocaleDateString("en-GB", {
                  day: "numeric", month: "short"
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="main">
        <div className="mobile-header">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <span /><span /><span />
          </button>
          <span>RudeBot 💢</span>
        </div>
        {activeId
          ? <>
              <ChatWindow messages={messages} loading={loading} />
              {error && <div className="error-bar">{error}</div>}
              <InputBar onSend={sendMessage} loading={loading} />
            </>
          : <div className="empty">
              <div className="empty-icon">💢</div>
              <h2>RudeBot</h2>
              <p>Helpful. Accurate. Absolutely insufferable.</p>
              <button className="empty-btn" onClick={newChat}>Start a chat</button>
            </div>
        }
      </div>
    </div>
  )
}
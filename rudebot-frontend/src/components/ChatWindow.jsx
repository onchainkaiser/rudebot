import { useEffect, useRef, useState } from "react"
import "./ChatWindow.css"

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  function formatTime() {
    return new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit", minute: "2-digit"
    })
  }

  async function copyMessage(text) {
    await navigator.clipboard.writeText(text)
  }
  
  const [copiedIndex, setCopiedIndex] = useState(null)

  async function copyMessage(text, index) {
    await navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }
  return (
    <>
      <div className="chat-header">
        <div className="status-dot" />
        RudeBot is online and deeply unimpressed
      </div>
      <div className="chat-window">
        {messages.map((m, i) => (
          <div key={i} className={`message-row ${m.role}`}>
            <div className="message-label">
              {m.role === "user" ? "You" : "RudeBot"}
            </div>
            <div className={`message ${m.role}`}>
              {m.content}
            <button
              className="copy-btn"
              onClick={() => copyMessage(m.content, i)}
              title="Copy"
            >
              {copiedIndex === i ? "Copied!" : "⎘"}
            </button>
            </div>
            <div className="message-time">{formatTime()}</div>
          </div>
        ))}
        {loading && (
          <div className="message-row assistant">
            <div className="message-label">RudeBot</div>
            <div className="message assistant">
              <div className="dot-pulse">
                <span style={{"--i": 0}}>●</span>
                <span style={{"--i": 1}}>●</span>
                <span style={{"--i": 2}}>●</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </>
  )
}
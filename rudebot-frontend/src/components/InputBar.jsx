import { useState, useEffect } from "react"

export default function InputBar({ onSend, loading }) {
  const [text, setText] = useState("")

  useEffect(() => {
    const handleResize = () => {
      window.scrollTo(0, document.body.scrollHeight)
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  function handleSend() {
    if (!text.trim() || loading) return
    onSend(text.trim())
    setText("")
  }

  return (
    <div className="input-bar">
      <input
        type="text"
        value={text}
        placeholder="Say something, if you dare..."
        onChange={e => setText(e.target.value)}
        onKeyDown={e => e.key === "Enter" && handleSend()}
        autoFocus
      />
      <button className="send-btn" onClick={handleSend} disabled={loading}>
        ↑
      </button>
    </div>
  )
}
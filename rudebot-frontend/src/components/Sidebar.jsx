export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>RudeBot 💢</h1>
        <button className="new-chat-btn" onClick={onNew}>+ New Chat</button>
      </div>
      <div className="sidebar-list">
        {conversations.length === 0 && (
          <p className="no-chats">No chats yet.</p>
        )}
        {conversations.map(c => (
          <div
            key={c.id}
            className={`convo-item ${c.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(c.id)}
          >
            <div className="convo-item-top">
              <div className="convo-title">{c.title}</div>
              <button
                className="delete-btn"
                onClick={e => { e.stopPropagation(); onDelete(c.id) }}
              >✕</button>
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
  )
}
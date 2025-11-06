// ChatSidebar.js - Lista de usuarios conectados y chat público
import React from "react";

function ChatSidebar({ users = [], setReceiver, currentReceiver }) {
  return (
    <div className="chat-sidebar">
      <h3>Usuarios</h3>
      <ul>
        <li
          style={{
            cursor: "pointer",
            padding: 8,
            background: currentReceiver === "public" ? "#128c7e" : "transparent",
            color: currentReceiver === "public" ? "#fff" : "#eee"
          }}
          onClick={() => setReceiver("public")}
        >
          Chat Público
        </li>
        {users.map((email) => (
          <li
            key={email}
            style={{
              cursor: "pointer",
              padding: 8,
              background: currentReceiver === email ? "#128c7e" : "transparent",
              color: "#fff"
            }}
            onClick={() => setReceiver(email)}
          >
            {email}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ChatSidebar;

// Chat.js - Componente principal del chat con Socket.IO
import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import axios from "axios";
import ChatSidebar from "./ChatSidebar";

const SOCKET_URL = "http://localhost:5000"; // Asegurar que coincide con backend
const socket = io(SOCKET_URL, { autoConnect: false }); // No conectar hasta que esté listo

function Chat({ user, onLogout }) {
  const [connected, setConnected] = useState(false); // Para mostrar estado de conexión
  const [users, setUsers] = useState([]); // Lista de usuarios conectados
  const [messages, setMessages] = useState([]); // Mensajes actuales
  const [text, setText] = useState(""); // Texto del input
  const [receiver, setReceiver] = useState("public"); // Para saber si es chat público o privado
  const [notifications, setNotifications] = useState([]); // Notificaciones
  const messagesEndRef = useRef(null); // Para scroll automático

  // Conexión inicial a Socket.IO
  useEffect(() => {
    socket.connect();
    socket.on("connect", () => {
      setConnected(true);
      socket.emit("register", { email: user.email, name: user.name });
    });

    // Recibir lista de usuarios conectados
    socket.on("users", (list) => setUsers(list));

    // Recibir mensajes
    socket.on("message", (msg) => {
      const isPublic = msg.type === "public";
      const isPrivateForMe = (msg.type === "private") && (msg.receiver === user.email || msg.sender === user.email);
      if (isPublic && receiver === "public") setMessages(prev => [...prev, msg]);
      if (isPrivateForMe && receiver !== "public") setMessages(prev => [...prev, msg]);
      scrollToBottom();
    });

    // Recibir notificaciones
    socket.on("notification", (note) => {
      setNotifications(prev => [...prev, note]);
      setTimeout(() => setNotifications(prev => prev.slice(1)), 5000); // desaparecer en 5s
    });

    // Cargar historial inicial
    fetchMessages();

    return () => {
      socket.off("connect");
      socket.off("users");
      socket.off("message");
      socket.off("notification");
      socket.disconnect();
    };
    // eslint-disable-next-line
  }, [receiver]);

  // Función para hacer scroll automático al final
  const scrollToBottom = () => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  // Obtener mensajes según tipo
  const fetchMessages = async () => {
    try {
      if (receiver === "public") {
        const res = await axios.get(`${SOCKET_URL}/api/messages/public`);
        setMessages(res.data);
      } else {
        const res = await axios.get(`${SOCKET_URL}/api/messages/private/${encodeURIComponent(user.email)}/${encodeURIComponent(receiver)}`);
        setMessages(res.data);
      }
      scrollToBottom();
    } catch (err) {
      console.error(err);
    }
  };

  // Enviar mensaje
  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const payload = { sender: user.name, senderEmail: user.email, receiver, text };
    socket.emit("message", payload);
    setText("");
  };

  return (
    <div className="chat-container">
      <ChatSidebar users={users} setReceiver={setReceiver} currentReceiver={receiver} />
      <div className="chat-main">
        <div className="chat-header">
          <h2>{receiver === "public" ? "💬 Chat Público" : `🔒 Privado: ${receiver}`}</h2>
          <div>
            <span style={{ marginRight: 12 }}>{user.name}</span>
            <button className="logout-btn" onClick={() => { socket.disconnect(); onLogout(); }}>Cerrar sesión</button>
          </div>
        </div>

        {/* Notificaciones */}
        <div style={{ padding: 10 }}>
          {notifications.map((note, i) => (
            <div key={i} style={{ background: "#ffeb3b", padding: 6, borderRadius: 4, marginBottom: 4 }}>{note}</div>
          ))}
        </div>

        {/* Mensajes */}
        <div className="chat-messages">
          {messages.map((m, i) => {
            const own = m.sender === user.email || m.sender === user.name;
            return (
              <div key={i} className={`message ${own ? "own" : "other"}`}>
                <strong>{m.sender}</strong>: {m.text}
                <div className="timestamp">{new Date(m.timestamp).toLocaleString()}</div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input de mensaje */}
        <form className="chat-input" onSubmit={handleSend}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder={receiver === "public" ? "Escribe en el chat público..." : `Mensaje a ${receiver}...`} />
          <button type="submit">Enviar</button>
        </form>
      </div>
    </div>
  );
}

export default Chat;

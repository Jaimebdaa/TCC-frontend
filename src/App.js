// App.js - Componente principal que maneja rutas y login
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Chat from "./components/Chat";

function App() {
  // Guardamos token en estado para manejar sesión
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login"; // Redirige a login
  };

  return (
    <Router>
      <Routes>
        {/* Ruta inicial: si hay token voy al chat, si no a login */}
        <Route path="/" element={<Navigate to={token ? "/chat" : "/login"} />} />
        <Route path="/login" element={<LoginPage setToken={setToken} />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* Ruta de chat solo accesible si hay token */}
        <Route path="/chat" element={token ? <Chat user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

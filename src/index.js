// index.js - Punto de entrada de React
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // Importo el componente principal App
import "./auth.css";      // Estilos para login/registro
import "./chat.css";      // Estilos para el chat

// Crear raíz de React en el div #root
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />); // Renderizo la App

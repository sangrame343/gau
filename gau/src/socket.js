// src/socket.js
import { io } from "socket.io-client";

// Create a single shared Socket.IO connection
const socket = io("http://localhost:5000", {
  withCredentials: true,
});

export default socket;

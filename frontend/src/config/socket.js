import { io } from "socket.io-client";

export const createSocket = () =>
  io(import.meta.env.VITE_API_URL, {
    autoConnect: true,
    auth: {
      token: localStorage.getItem("token"),
    },
  });

import { createContext, useContext, useEffect, useState } from "react";
import axios from "../config/axios.js";
import { createSocket } from "../config/socket.js";

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setInitializing(false);
      return;
    }

    axios
      .get("/users/me")
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => {
        setInitializing(false);
      });
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const socket = createSocket();

    socket.on("friendship:removed", (payload) => {
      setNotification(payload.message || "A friendship was removed.");
    });

    socket.on("friend-request:created", (payload) => {
      setNotification(`${payload.alias} sent you a friend request`);
    });

    socket.on("private-chat:invite", (payload) => {
      setNotification(payload.message || `${payload.alias} is inviting you to a private chat.`);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    if (!notification) {
      return undefined;
    }

    const timer = window.setTimeout(() => setNotification(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const logout = async () => {
    try {
      await axios.post("/users/logout");
    } catch (error) {
      console.log("Logout request skipped:", error.message);
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      setNotification("");
    }
  };

  return (
    <UserContext.Provider
      value={{ user, setUser, initializing, logout, notification, setNotification }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);

import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../config/axios.js";
import { createSocket } from "../config/socket.js";
import { useUser } from "../context/user.context.jsx";

const FriendChat = () => {
  const navigate = useNavigate();
  const { friendshipId } = useParams();
  const { user, notification } = useUser();
  const [friendship, setFriendship] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("Opening private chat...");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const socketRef = useRef(null);
  const messageBoxRef = useRef(null);

  const scrollToBottom = () => {
    if (!messageBoxRef.current) {
      return;
    }

    requestAnimationFrame(() => {
      if (messageBoxRef.current) {
        messageBoxRef.current.scrollTop = messageBoxRef.current.scrollHeight;
      }
    });
  };

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;
    let active = true;

    const loadFriendship = async () => {
      try {
        const response = await axios.get(`/friends/${friendshipId}`);

        if (active) {
          setFriendship(response.data.friendship);
        }
      } catch (requestError) {
        setError(requestError.response?.data?.error || "Unable to load private chat");
      }
    };

    loadFriendship();

    socket.on("connect", () => {
      socket.emit("join-private-chat", { friendshipId }, (response) => {
        if (!response?.ok) {
          setError(response?.error || "Unable to join private chat");
          return;
        }

        setStatus("Private chat is active. Messages stay off the public room.");
      });
    });

    socket.on("private-message", (payload) => {
      if (payload.friendshipId !== friendshipId) {
        return;
      }

      setMessages((current) => [...current, payload]);
    });

    socket.on("private-system-message", (payload) => {
      setNotice(payload.content || "Your friend left the private chat.");
    });

    socket.on("disconnect", () => {
      setStatus("Connection lost. Trying to reconnect...");
    });

    return () => {
      active = false;
      if (socket.connected) {
        socket.emit("leave-private-chat", { friendshipId });
      }
      socket.disconnect();
    };
  }, [friendshipId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || !socketRef.current) {
      return;
    }

    socketRef.current.emit(
      "private-message",
      { friendshipId, content: trimmedMessage },
      (response) => {
        if (!response?.ok) {
          setError(response?.error || "Unable to send private message");
        }
      }
    );

    setMessage("");
  };

  const sendInvite = () => {
    if (!socketRef.current) {
      return;
    }

    socketRef.current.emit("send-private-chat-invite", { friendshipId }, (response) => {
      if (!response?.ok) {
        setError(response?.error || "Unable to send private chat invite");
        return;
      }

      setNotice(response.message || "Private chat invite sent");
    });
  };

  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-white">
      <section className="mx-auto flex h-screen max-w-5xl flex-col px-4 py-4">
        <header className="flex items-center justify-between rounded-3xl border border-slate-800 bg-slate-900 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Private Chat</p>
            <h1 className="mt-1 text-2xl font-semibold text-white">
              {friendship?.privateNickname || friendship?.friendLabel || "Friend"}
            </h1>
            <p className="text-sm text-slate-400">
              Public room ke bahar sirf accepted friends yahan chat kar sakte hain.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={sendInvite}
              className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-100 transition hover:bg-cyan-500 hover:text-black"
            >
              Invite Friend
            </button>
            <button
              onClick={() => navigate("/home")}
              className="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:bg-white hover:text-black"
            >
              Back
            </button>
          </div>
        </header>

        {status ? (
          <p className="mt-4 rounded-xl bg-slate-800 px-4 py-3 text-sm text-slate-300">{status}</p>
        ) : null}
        {error ? (
          <p className="mt-4 rounded-xl bg-red-900/40 px-4 py-3 text-sm text-red-200">{error}</p>
        ) : null}
        {notice ? (
          <p className="mt-4 rounded-xl bg-amber-900/40 px-4 py-3 text-sm text-amber-200">{notice}</p>
        ) : null}
        {notification ? (
          <p className="mt-4 rounded-xl bg-cyan-900/40 px-4 py-3 text-sm text-cyan-200">
            {notification}
          </p>
        ) : null}

        <section className="mt-4 flex min-h-0 flex-1 flex-col rounded-3xl border border-slate-800 bg-slate-900">
          <div
            ref={messageBoxRef}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
          >
            <div className="flex min-h-full flex-col gap-3">
              {messages.length === 0 ? (
                <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-700 bg-slate-800 px-5 py-4 text-center text-sm text-slate-300">
                  Ye private thread abhi khali hai. Yahan bheje gaye messages public room me visible nahi honge.
                </div>
              ) : (
                messages.map((item) => {
                  const isMe = item.senderId === user?._id;
                  const isAI = item.alias === "assistant_ai";
                  const friendDisplayName =
                    friendship?.privateNickname || friendship?.friendLabel || item.alias;

                  return (
                    <div
                      key={item.id}
                      className={`w-fit max-w-[24rem] rounded-2xl border px-4 py-3 ${
                        isAI
                          ? "border-emerald-500/30 bg-emerald-500/10"
                          : isMe
                          ? "ml-auto border-cyan-500/30 bg-cyan-500/10"
                          : "border-slate-700 bg-slate-800"
                      }`}
                    >
                      <p className={`text-xs ${isAI ? "text-emerald-300" : "text-cyan-200"}`}>
                        {isAI ? "@ai" : isMe ? "You" : friendDisplayName}
                      </p>
                      <p className="mt-1 break-words text-sm text-white">{item.content}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex gap-3 border-t border-slate-800 px-4 py-4">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sendMessage();
                }
              }}
              placeholder="Send a private message"
              className="flex-1 rounded-2xl bg-slate-800 px-4 py-3 text-white outline-none"
            />

            <button
              onClick={sendMessage}
              disabled={!message.trim()}
              className="rounded-2xl bg-white px-5 py-3 text-black disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </section>
      </section>
    </main>
  );
};

export default FriendChat;

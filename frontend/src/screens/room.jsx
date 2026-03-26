import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../config/axios.js";
import { createSocket } from "../config/socket.js";
import { useUser } from "../context/user.context.jsx";

const Room = () => {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const { notification } = useUser();
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [selfAlias, setSelfAlias] = useState("");
  const [status, setStatus] = useState("Connecting to room...");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const socketRef = useRef(null);
  const messageBox = useRef(null);

  const scrollToBottom = () => {
    if (!messageBox.current) {
      return;
    }

    requestAnimationFrame(() => {
      if (messageBox.current) {
        messageBox.current.scrollTop = messageBox.current.scrollHeight;
      }
    });
  };

  useEffect(() => {
    let active = true;
    const socket = createSocket();
    socketRef.current = socket;

    const setup = async () => {
      try {
        const response = await axios.get(`/rooms/${roomId}`);
        if (active) {
          setRoom(response.data.room);
        }
      } catch (requestError) {
        setError(requestError.response?.data?.error || "Unable to load room");
      }
    };

    setup();

    socket.on("connect", () => {
      socket.emit("join-room", { roomId }, (response) => {
        if (!response?.ok) {
          setError(response?.error || "Unable to join room");
          return;
        }

        setRoom(response.room);
        setSelfAlias(response.selfAlias);
        setParticipants(response.participants);
        setStatus(`You are chatting as ${response.selfAlias}`);
      });
    });

    socket.on("participants:update", (nextParticipants) => {
      setParticipants(nextParticipants);
    });

    socket.on("chat-message", (payload) => {
      setMessages((current) => [...current, { ...payload, type: "chat" }]);
    });

    socket.on("system-message", (payload) => {
      setMessages((current) => [...current, { ...payload, type: "system" }]);
    });

    socket.on("friend-request:created", (payload) => {
      setNotice(`${payload.alias} sent you a friend request`);
    });

    socket.on("friendship:removed", (payload) => {
      setNotice(payload.message || "A friendship was removed.");
    });

    socket.on("disconnect", () => {
      setStatus("Connection lost. Trying to reconnect...");
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, participants]);

  const send = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || !socketRef.current) {
      return;
    }

    socketRef.current.emit("chat-message", { content: trimmedMessage }, (response) => {
      if (!response?.ok) {
        setError(response?.error || "Unable to send message");
      }
    });

    setMessage("");
  };

  const sendFriendRequest = (targetAlias) => {
    socketRef.current?.emit("send-friend-request", { targetAlias }, (response) => {
      if (!response?.ok) {
        setError(response?.error || "Unable to send friend request");
        return;
      }

      setNotice(response.message);
    });
  };

  return (
    <main className="h-screen w-screen flex overflow-hidden bg-slate-950 text-white">
      <section className="relative flex h-screen w-full max-w-md flex-col border-r border-slate-800 bg-slate-900">
        <header className="absolute top-0 z-10 flex w-full items-center justify-between rounded-b-xl bg-slate-900 px-4 py-3 text-white shadow-sm">
          <button
            onClick={() => navigate("/project")}
            className="flex items-center gap-2 rounded-full border border-slate-700 px-3 py-2 text-sm transition hover:bg-white hover:text-black"
          >
            <i className="ri-arrow-left-line" />
            <span>Back</span>
          </button>

          <div className="text-center">
            <h1 className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
              {room?.name || "Anonymous Room"}
            </h1>
            <p className="text-[11px] text-slate-400">{selfAlias || "Assigning alias..."}</p>
          </div>

          <button
            onClick={() => setIsSidePanelOpen((prev) => !prev)}
            className="rounded-full border border-slate-700 p-2 transition hover:bg-white hover:text-black"
          >
            <i className="ri-group-fill" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col pt-20">
          {status ? <p className="mx-3 mb-2 rounded-md bg-slate-800 px-3 py-2 text-xs text-slate-300">{status}</p> : null}
          {notice || notification ? (
            <p className="mx-3 mb-2 rounded-md bg-emerald-900/40 px-3 py-2 text-xs text-emerald-200">
              {notice || notification}
            </p>
          ) : null}
          {error ? <p className="mx-3 mb-2 rounded-md bg-red-900/40 px-3 py-2 text-xs text-red-200">{error}</p> : null}

          <div
            ref={messageBox}
            className="no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-slate-900 px-3 pb-24 pt-2"
          >
            <div className="flex min-h-full flex-col gap-2">
            {messages.length === 0 ? (
              <div className="mx-auto mt-8 max-w-xs rounded-xl border border-slate-700 bg-slate-800 p-4 text-center text-sm text-slate-300">
              <p>Once you leave, everything disappears.</p>
                <ul className="text-xs space-y-1 text-slate-400">
                  <li> No misleading | Respect | No Harrasment</li>
                </ul>

              </div>
            ) : (
              messages.map((msg, index) => {
                if (msg.type === "system") {
                  return (
                    <div
                      key={msg.id || index}
                      className="mx-auto rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-xs text-slate-400"
                    >
                      {msg.content}
                    </div>
                  );
                }

                const isMe = msg.alias === selfAlias;
                const isAI = msg.alias === "assistant_ai";

                return (
                  <div
                    key={msg.id || index}
                    className={`w-fit rounded-md border p-3 text-white ${
                      isAI
                        ? "max-w-[20rem] border-cyan-500/40 bg-slate-800"
                        :
                      isMe
                        ? "ml-auto max-w-[13rem] border-slate-600 bg-slate-700"
                        : "max-w-[13rem] border-slate-700 bg-slate-800"
                    }`}
                  >
                    <small className={`text-xs ${isAI ? "text-emerald-300" : "text-cyan-200"}`}>
                      {isAI ? "@ai" : msg.alias}
                    </small>
                    <div className="mt-1 text-sm break-words">
                      <p>{msg.content}</p>
                    </div>
                  </div>
                );
              })
            )}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 flex w-full gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  send();
                }
              }}
              placeholder="Type a message"
              className="flex-grow rounded-md bg-gray-800 px-4 py-3 text-white outline-none"
            />

            <button
              onClick={send}
              disabled={!message.trim()}
              className="bg-white px-5 text-black disabled:opacity-50"
            >
              <i className="ri-send-plane-fill" />
            </button>
          </div>
        </div>

        <div
          className={`absolute top-0 left-0 z-40 h-full w-full bg-slate-50 text-black transition-transform ${
            isSidePanelOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <header className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <h1 className="text-lg font-semibold">Participants</h1>
            <button onClick={() => setIsSidePanelOpen(false)}>
              <i className="ri-close-fill" />
            </button>
          </header>

          <div className="flex flex-col gap-2 p-2">
            {participants.map((participant) => (
              <div
                key={participant.alias}
                className="flex items-center justify-between gap-3 rounded-md p-3 transition hover:bg-slate-200"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
                    <i className="ri-user-fill" />
                  </div>
                  <div>
                    <span className="block font-medium">{participant.alias}</span>
                    <small className="text-slate-500">
                      {participant.isSelf ? "This is you" : "Anonymous participant"}
                    </small>
                  </div>
                </div>

                {participant.isSelf ? (
                  <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">You</span>
                ) : (
                  <button
                    onClick={() => sendFriendRequest(participant.alias)}
                    className="rounded-full bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
                  >
                    Add Friend
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="right hidden h-full flex-grow bg-red-50 md:block">
        <div className="flex h-full flex-col justify-between bg-[linear-gradient(135deg,#0f172a_0%,#111827_45%,#1e293b_100%)] p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">BAATचित</p>
            <h2 className="mt-4 text-5xl font-semibold leading-tight text-white">
              BAATचित
              <br />
              
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
             Baatchit was created to give your hidden thoughts a voice, without fear or judgment.
             A place where you can be real, stay anonymous, and truly be heard.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-200">Room Topic</p>
            <p className="mt-3 text-xl text-white">{room?.topic || "Open conversation room"}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              <span className="rounded-full border border-white/10 px-3 py-2">
                Alias: {selfAlias || "assigning"}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-2">
                Participants: {participants.length}
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Room;

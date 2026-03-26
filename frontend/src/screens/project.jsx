import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios.js";

const Project = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomTopic, setRoomTopic] = useState("");
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");

  const loadRooms = async () => {
    try {
      const response = await axios.get("/rooms");
      setRooms(response.data.rooms || []);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load chat rooms");
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const createRoom = async (event) => {
    event.preventDefault();

    try {
      await axios.post("/rooms", { name: roomName, topic: roomTopic });
      setRoomName("");
      setRoomTopic("");
      setIsModalOpen(false);
      await loadRooms();
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to create room");
    }
  };

  return (
    <main className="min-h-screen bg-[#07131a] p-4 text-white">
      <section className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
              BAATचित
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">PROJECTS</h1>
            <p className="mt-2 text-sm text-slate-300">
              Stay on topic, respect others, no spam, no harassment — your identity is hidden, but responsibility is तुम्हारी.
            </p>
          </div>

          <button
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium transition hover:bg-white/10"
            onClick={() => navigate("/home")}
          >
            Back To Dashboard
          </button>
        </div>

        {error ? <p className="banner-error mb-4">{error}</p> : null}

        <div className="projects flex flex-wrap gap-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="min-h-36 min-w-64 rounded-2xl border border-blue-300/30 bg-blue-600 p-5 text-left shadow-lg shadow-blue-950/30 transition hover:bg-blue-500"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">New Project</h2>
              <i className="ri-add-line text-2xl" />
            </div>
            <p className="mt-3 max-w-52 text-sm text-blue-100">
              Room created. Accessible globally by everyone.
            </p>
          </button>

          {rooms.map((room) => (
            <div
              key={room._id}
              onClick={() => navigate(`/rooms/${room._id}`)}
              className="min-h-28 min-w-52 max-w-56 overflow-hidden cursor-pointer rounded-2xl border border-slate-700 bg-[#0d1d25] p-4 transition hover:border-cyan-400/40 hover:bg-[#132a35]"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-lg font-semibold capitalize leading-6">
                  {room.name}
                </h2>
                <span className="shrink-0 rounded-full bg-cyan-400/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
                  {room.activeUsers} live
                </span>
              </div>

              <p className="mt-2 max-w-full break-words text-xs leading-5 text-slate-300">
                {room.topic || "Open conversation room"}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <i className="ri-user-line" />
                <span>Tap to enter chat room</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0f1525] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Create New Project</h2>
              <button
                className="rounded-full border border-white/10 p-2 transition hover:bg-white/10"
                onClick={() => setIsModalOpen(false)}
                type="button"
              >
                <i className="ri-close-line" />
              </button>
            </div>

            <form className="space-y-4" onSubmit={createRoom}>
              <label className="block text-sm text-slate-300">
                Room Name
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 py-3 text-white outline-none"
                  value={roomName}
                  onChange={(event) => setRoomName(event.target.value)}
                  required
                />
              </label>

              <label className="block text-sm text-slate-300">
                Topic
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 py-3 text-white outline-none"
                  value={roomTopic}
                  onChange={(event) => setRoomTopic(event.target.value)}
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  className="rounded-xl border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10"
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                  type="submit"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
};

export default Project;

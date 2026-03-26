const rooms = new Map();
const socketIndex = new Map();

const buildAlias = () => `user_${String(Math.floor(1 + Math.random() * 999)).padStart(3, "0")}`;

const ensureRoom = (roomId) => {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Map());
  }

  return rooms.get(roomId);
};

const generateUniqueAlias = (roomId) => {
  const participants = ensureRoom(roomId);
  const aliases = new Set([...participants.values()].map((participant) => participant.alias));

  let alias = buildAlias();
  while (aliases.has(alias)) {
    alias = buildAlias();
  }

  return alias;
};

export const joinRoom = ({ roomId, userId, socketId }) => {
  const participants = ensureRoom(roomId);
  const alias = generateUniqueAlias(roomId);

  const participant = {
    socketId,
    userId,
    alias,
    joinedAt: new Date().toISOString(),
  };

  participants.set(socketId, participant);
  socketIndex.set(socketId, roomId);

  return participant;
};

export const leaveRoom = (socketId) => {
  const roomId = socketIndex.get(socketId);

  if (!roomId) {
    return null;
  }

  const participants = rooms.get(roomId);
  const participant = participants?.get(socketId) || null;

  participants?.delete(socketId);
  socketIndex.delete(socketId);

  if (participants && participants.size === 0) {
    rooms.delete(roomId);
  }

  return participant ? { roomId, participant } : null;
};

export const listPublicParticipants = (roomId, currentUserId = null) => {
  const participants = rooms.get(roomId);

  if (!participants) {
    return [];
  }

  return [...participants.values()]
    .map((participant) => ({
      alias: participant.alias,
      isSelf: participant.userId === currentUserId,
    }))
    .sort((left, right) => Number(right.isSelf) - Number(left.isSelf) || left.alias.localeCompare(right.alias));
};

export const getRoomPopulation = (roomId) => rooms.get(roomId)?.size || 0;

export const findParticipantByAlias = (roomId, alias) => {
  const participants = rooms.get(roomId);

  if (!participants) {
    return null;
  }

  return [...participants.values()].find((participant) => participant.alias === alias) || null;
};

let ioInstance = null;

export const setSocketServer = (io) => {
  ioInstance = io;
};

export const emitToUser = (userId, eventName, payload) => {
  if (!ioInstance) {
    return;
  }

  ioInstance.to(`user:${userId}`).emit(eventName, payload);
};

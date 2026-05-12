const { Server } = require('socket.io');

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('Socket Connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('Socket Disconnected:', socket.id);
    });
  });

  return io;
};

module.exports = setupSocket;

let io;

const initializeSocket = (server) => {

    const { Server } = require("socket.io");

    io = new Server(server, {
        cors: {
            origin: ["http://localhost:5173", "http://localhost:5000"],
            methods: ["GET", "POST", "PUT", "DELETE"],
        }
    });

};

const getIO = () => io;

module.exports = {
    initializeSocket,
    getIO
};
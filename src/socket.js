
import { io } from 'socket.io-client';

let socket = null;

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// Connect the logged-in user
export const connectSocket = (token) => {
    if (!token) {
        console.error('Socket connection requires a JWT token.');
        return null;
    }

    // Reuse an existing connection
    if (socket?.connected) {
        return socket;
    }

    // Disconnect an old connection before reconnecting
    if (socket) {
        socket.disconnect();
    }

    socket = io(SOCKET_URL, {
        auth: {
            token
        },
        transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
        console.log('LifeLoop Socket Connected:', socket.id);
    });

    socket.on('connect_error', (error) => {
        console.error('Socket Connection Error:', error.message);
    });

    socket.on('disconnect', (reason) => {
        console.log('Socket Disconnected:', reason);
    });

    return socket;
};

// Disconnect the user
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

// Get the current socket
export const getSocket = () => socket;

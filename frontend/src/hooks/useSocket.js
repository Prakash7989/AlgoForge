import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export const useSocket = (problemId) => {
  const [status, setStatus] = useState('idle');
  const socketRef = useRef(null);
  const [output, setOutput] = useState([]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      console.log('Connected to socket');
    });

    socketRef.current.on('terminal:output', (data) => {
      setOutput((prev) => [...prev, data]);
    });

    socketRef.current.on('terminal:clear', () => {
      setOutput([]);
    });

    socketRef.current.on('execution:status', (newStatus) => {
      setStatus(newStatus);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const clearTerminal = () => {
    setOutput([]);
    socketRef.current?.emit('terminal:clear');
  };

  return { status, output, clearTerminal, socket: socketRef.current };
};

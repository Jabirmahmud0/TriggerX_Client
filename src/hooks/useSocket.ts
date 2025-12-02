import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const useSocket = () => {
  const { token } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [socketInstance, setSocketInstance] = useState<Socket | null>(null);

  useEffect(() => {
    console.log('Socket effect triggered, token exists:', !!token);
    
    // If token exists but socket is not initialized, create it
    if (token && !socketRef.current) {
      console.log('Initializing new socket connection with token:', token.substring(0, 10) + '...', 'Token length:', token.length);
      // Initialize socket connection
      socketRef.current = io('http://localhost:3002', {
        auth: {
          token,
        },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        withCredentials: true,
        transports: ['websocket', 'polling'],
      });

      socketRef.current.on('connect', () => {
        console.log('Connected to socket server with ID:', socketRef.current?.id);
        // Update the state when socket connects
        setSocketInstance(socketRef.current);
      });

      socketRef.current.on('disconnect', (reason) => {
        console.log('Disconnected from socket server. Reason:', reason);
        // Update the state when socket disconnects
        setSocketInstance(null);
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        // Update the state when connection fails
        setSocketInstance(null);
      });
      
      // Log all events for debugging
      socketRef.current.onAny((event, ...args) => {
        console.log('Socket event received:', event, args);
      });
    }
    
    // If token doesn't exist but socket is initialized, disconnect it
    if (!token && socketRef.current) {
      console.log('Token removed, disconnecting socket');
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocketInstance(null);
    }

    // Cleanup function for when token changes or component unmounts
    return () => {
      if (socketRef.current) {
        console.log('Disconnecting socket on cleanup');
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocketInstance(null);
      }
    };
  }, [token]);

  console.log('Returning socket from useSocket hook:', !!socketInstance);
  return socketInstance;
};

export default useSocket;
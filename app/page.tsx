'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import Ticker from './components/Ticker';

export default function Home() {
  const [messageQueue, setMessageQueue] = useState<string[]>([]);

  useEffect(() => {
    // Socket.io connection
    // In production, connect to /overlay/socket.io which is routed through Cloudflare Tunnel
    // The socket server runs on port 3001 and is accessible via /overlay/socket.io/*
    const socketOptions: any = {
      path: '/overlay/socket.io',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    };

    // Connect to Socket.io server
    const newSocket = io(socketOptions);

    // Listen for text messages and add to queue
    newSocket.on('text-message', (data: { text: string; timestamp: number }) => {
      setMessageQueue((prev) => [...prev, data.text]);
    });

    // Listen for clear queue command
    newSocket.on('clear-queue', () => {
      setMessageQueue([]);
    });

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  const handleMessageComplete = () => {
    // Remove the first message from the queue
    setMessageQueue((prev) => prev.slice(1));
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-transparent font-sans">
      <video
        className="absolute -bottom-4 right-3 h-72 w-auto"
        autoPlay
        loop
        muted
      >
        <source src="/icon.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <Ticker
        messages={messageQueue}
        onMessageComplete={handleMessageComplete}
      />
    </div>
  )
}

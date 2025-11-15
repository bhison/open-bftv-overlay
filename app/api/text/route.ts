import { NextRequest, NextResponse } from 'next/server';
import { Server as SocketIOServer } from 'socket.io';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required and must be a string' },
        { status: 400 }
      );
    }

    // Check if we're using an external socket.io server (for Vercel/serverless)
    const socketServerUrl = "https://tv.danpage.uk/overlay/socket.io";
    
    if (socketServerUrl) {
      // Use external socket.io server via HTTP API
      try {
        const eventType = text.trim() === '!clear' ? 'clear-queue' : 'text-message';
        const payload = text.trim() === '!clear' 
          ? { timestamp: Date.now() }
          : { text, timestamp: Date.now() };

        const response = await fetch(`${socketServerUrl}/api/broadcast`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ event: eventType, data: payload }),
        });

        if (!response.ok) {
          throw new Error(`External socket server returned ${response.status}`);
        }

        const result = await response.json();
        return NextResponse.json({ 
          success: true, 
          message: text.trim() === '!clear' ? 'Queue cleared' : 'Text broadcasted' 
        });
      } catch (error) {
        console.error('Error calling external socket server:', error);
        return NextResponse.json(
          { error: 'Failed to connect to socket server' },
          { status: 500 }
        );
      }
    }

    // Local development: use global io instance from server.ts
    const io = (global as any).io as SocketIOServer;

    if (!io) {
      return NextResponse.json(
        { 
          error: 'Socket.io server not initialized. For Vercel deployment, you must:\n1. Deploy socket-server.js to a platform like Railway, Render, or Fly.io\n2. Set SOCKET_IO_SERVER_URL environment variable in Vercel to your socket server URL\n3. Set NEXT_PUBLIC_SOCKET_IO_SERVER_URL for client-side connections\nSee DEPLOYMENT.md for detailed instructions.' 
        },
        { status: 500 }
      );
    }

    // Check for special !clear command
    if (text.trim() === '!clear') {
      io.emit('clear-queue', { timestamp: Date.now() });
      return NextResponse.json({ success: true, message: 'Queue cleared' });
    }

    // Emit the text to all connected clients
    io.emit('text-message', { text, timestamp: Date.now() });

    return NextResponse.json({ success: true, message: 'Text broadcasted' });
  } catch (error) {
    console.error('Error in POST /api/text:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


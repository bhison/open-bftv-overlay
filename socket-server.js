const http = require('http');
const { Server } = require('socket.io');
const express = require('express');

const app = express();
const server = http.createServer(app);
// Socket.io server configuration
// When accessed via Cloudflare Tunnel at /overlay/socket.io/*, the request is forwarded
// to localhost:3001 with the full path /overlay/socket.io/*
// So we need to configure socket.io to handle /overlay/socket.io path
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  // Configure path to match the tunnel route
  path: '/overlay/socket.io',
  // Allow connections from overlay path
  allowEIO3: true,
});

// Middleware to parse JSON
app.use(express.json());

// Store connected clients
const clients = new Set();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  clients.add(socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    clients.delete(socket.id);
  });
});

// HTTP API endpoint for broadcasting messages (for Vercel serverless functions)
app.post('/api/broadcast', (req, res) => {
  try {
    const { event, data } = req.body;

    if (!event) {
      return res.status(400).json({ error: 'Event type is required' });
    }

    // Emit to all connected clients
    io.emit(event, data);

    console.log(`Broadcasted ${event} to ${clients.size} clients`);
    res.json({ success: true, clients: clients.size });
  } catch (error) {
    console.error('Error broadcasting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    clients: clients.size,
    uptime: process.uptime(),
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});


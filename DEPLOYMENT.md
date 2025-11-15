# Deployment Guide for BFTV Stream Overlay

## Problem

When deploying to Vercel, the custom `server.ts` file that initializes socket.io is not used. Vercel uses serverless functions, which don't support persistent WebSocket connections. This causes the error: "Socket.io server not initialized".

## Solution

Deploy a separate socket.io server and configure your Vercel deployment to use it.

## Steps

### 1. Deploy the Socket.io Server

The socket.io server (`socket-server.js`) needs to be deployed to a platform that supports persistent connections:

**Option A: Railway (Recommended - Free tier available)**
1. Go to [railway.app](https://railway.app)
2. Create a new project
3. Add a new service from GitHub repo
4. Set the root directory to `bftv-stream-overlay`
5. Set the start command to: `node socket-server.js`
6. Add environment variable: `PORT=3001` (or let Railway assign one)
7. Deploy

**Option B: Render**
1. Go to [render.com](https://render.com)
2. Create a new Web Service
3. Connect your GitHub repo
4. Set:
   - Root Directory: `bftv-stream-overlay`
   - Build Command: (leave empty)
   - Start Command: `node socket-server.js`
5. Deploy

**Option C: Fly.io**
1. Install flyctl: `curl -L https://fly.io/install.sh | sh`
2. Run `fly launch` in the `bftv-stream-overlay` directory
3. Update `fly.toml` if needed
4. Deploy: `fly deploy`

### 2. Get the Socket Server URL

After deployment, note the URL of your socket server (e.g., `https://your-socket-server.railway.app` or `https://your-socket-server.onrender.com`).

### 3. Configure Vercel Environment Variables

In your Vercel project settings:

1. Go to **Settings** → **Environment Variables**
2. Add the following variables:

   - **`SOCKET_IO_SERVER_URL`** (for API routes)
     - Value: `https://your-socket-server.railway.app` (your deployed socket server URL)
     - Environment: Production, Preview, Development

   - **`NEXT_PUBLIC_SOCKET_IO_SERVER_URL`** (for client-side)
     - Value: `https://your-socket-server.railway.app` (same URL)
     - Environment: Production, Preview, Development

### 4. Redeploy on Vercel

After adding the environment variables, trigger a new deployment:
- Push a commit, or
- Go to **Deployments** → **Redeploy**

## How It Works

1. **Local Development**: Uses `server.ts` which creates a socket.io server on the same port as Next.js
2. **Vercel Deployment**: 
   - Client connects to the external socket.io server (via `NEXT_PUBLIC_SOCKET_IO_SERVER_URL`)
   - API route (`/api/text`) calls the external server's HTTP API endpoint (`/api/broadcast`)
   - External server broadcasts to all connected clients

## Testing

1. **Test the socket server**: Visit `https://your-socket-server.railway.app/health`
2. **Test the admin panel**: Use the admin input on your Vercel deployment
3. **Test the overlay**: Open the overlay page and verify messages appear

## Troubleshooting

### "Socket.io server not initialized" error
- Check that `SOCKET_IO_SERVER_URL` is set in Vercel
- Verify the socket server is running and accessible
- Check the socket server logs

### Messages not appearing
- Check that `NEXT_PUBLIC_SOCKET_IO_SERVER_URL` is set in Vercel
- Verify the client can connect to the socket server (check browser console)
- Check CORS settings on the socket server

### CORS errors
The socket server is configured to allow all origins. If you need to restrict it, update `socket-server.js`:

```javascript
cors: {
  origin: 'https://your-vercel-app.vercel.app',
  methods: ['GET', 'POST'],
}
```


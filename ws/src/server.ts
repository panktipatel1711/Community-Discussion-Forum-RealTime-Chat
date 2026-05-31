import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import * as jwt from 'jsonwebtoken';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:3000', credentials: true }
});

const pubClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
const subClient = pubClient.duplicate();

async function initSockets() {
  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];
    if (!token) return next(new Error('Authentication Error: Missing security payload authorization.'));
    
    try {
      const parsedToken = token.startsWith('Bearer ') ? token.slice(7) : token;
      const decoded = jwt.verify(parsedToken, process.env.JWT_SECRET || 'a_deeply_complex_high_entropy_secret_string_generation_value_2026') as any;
      socket.data.userId = decoded.sub;
      next();
    } catch (err) {
      next(new Error('Authentication Error: Verification credentials bad signature context.'));
    }
  });

  io.on('connection', (socket) => {
    const currentUserId = socket.data.userId;
    console.log(`🔌 Channel connected established cleanly: user token id reference -> ${currentUserId}`);

    socket.on('room:join', (roomId: string) => {
      socket.join(roomId);
      console.log(`👤 User [${currentUserId}] added into internal subscription matrix room: [${roomId}]`);
    });

    socket.on('message:send', async (payload: { room: string; content: string; username: string }) => {
      const broadcastPayload = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        room: payload.room,
        content: payload.content,
        authorId: currentUserId,
        authorName: payload.username,
        createdAt: new Date().toISOString()
      };
      
      io.to(payload.room).emit('message:new', broadcastPayload);
    });

    socket.on('typing:start', (payload: { room: string; username: string }) => {
      socket.to(payload.room).emit('typing:status', { room: payload.room, username: payload.username, isTyping: true });
    });

    socket.on('typing:stop', (payload: { room: string; username: string }) => {
      socket.to(payload.room).emit('typing:status', { room: payload.room, username: payload.username, isTyping: false });
    });

    socket.on('disconnect', () => {
      console.log(`⚡ Lifecycle connection termination trace for client session hook -> ${socket.id}`);
    });
  });

  httpServer.listen(4001, () => {
    console.log('📡 Horizontally Scalable Socket Gateway online listening execution pipeline target on Port 4001');
  });
}

initSockets().catch(err => console.error('CRITICAL STRUCT SYSTEM FAULT FORCING TERMINATION:', err)); 

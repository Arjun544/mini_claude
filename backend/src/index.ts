import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { config } from './config/env';
import { registerChatSocket } from './sockets/chat';
import authRouter from './routes/auth';
// import uploadRouter from './routes/upload.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: { origin: '*' }, // Tighten this in production
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
// app.use('/api/upload', uploadRouter); // Upload stays as REST

// Register socket handlers
registerChatSocket(io);

app.get('/health', (_req, res) => {
    res.json({ status: 'ok', model: config.model });
});

httpServer.listen(config.port, () => {
    console.log(`\n🚀 Claude backend running on http://localhost:${config.port}`);
    console.log(`   Model  : ${config.model}`);
    console.log(`   Socket : ws://localhost:${config.port}\n`);
});
import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app';
import { initSocket } from './socket';

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

// initialize Socket.IO for realtime in-app notifications
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
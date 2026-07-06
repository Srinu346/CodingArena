import Express from 'express';
import authRouter from './authentication/index.js';
import contestRouter from './room/index.js';
import submissionsRouter from './submissions/index.js';
import prisma from "@repo/db";
import { closeRedisConnection } from './config/redis.js';
import { closeCodeExecutionQueue } from './queues/codeExecutionQueue.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = Express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.WEB_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(Express.json());
app.use(cookieParser());
app.use('/auth', authRouter);
app.use('/contest', contestRouter);
app.use('/submissions', submissionsRouter);

const users = await prisma.user.findMany();
console.log(users);

app.get('/', (req, res) => {
  res.send('Welcome to the API');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

const shutdown = async () => {
  await closeCodeExecutionQueue();
  await closeRedisConnection();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

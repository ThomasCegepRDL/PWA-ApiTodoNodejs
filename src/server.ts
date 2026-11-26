import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import yaml from 'yamljs';
import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto'

import { createTodoRoutes } from './routes/todo.routes';
import { createHealthRoutes } from './routes/health.routes';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './routes/auth.routes';
import { bedroomRouter } from './routes/bedroom.routes';
import { reservationRouter } from './routes/reservation.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());


app.use('/api', createTodoRoutes());
app.use('/api/bedroom', bedroomRouter());
app.use('/api/user', authRouter());
app.use('/api/reservation', reservationRouter());
app.use('/', createHealthRoutes());

/*if (process.env.NODE_ENV === 'development') {
  const swaggerDocument = yaml.load(path.join(__dirname, 'swagger.yml'));
  app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}*/

if(process.env.NODE_ENV !== 'production') {
  const swaggerDocument = yaml.load(path.resolve('swagger.yml'));
  app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

const appId = 'app_' + crypto.randomBytes(16).toString('hex')
const appSecret = crypto.randomBytes(32).toString('hex')

const clientId = 'client_' + crypto.randomBytes(16).toString('hex')
const clientSecret = crypto.randomBytes(32).toString('hex')

console.log("JWT_SECRET :", process.env.JWT_SECRET);
console.log("JWT_SECRET chargé :", !!process.env.JWT_SECRET);

app.get('/ping', (req, res) => {
  res.json({ message: 'pong', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
  console.log(`📚 API Documentation available at http://localhost:${port}/swagger`);
  console.log(`❤️  Health check available at http://localhost:${port}/health`);
  console.log(`🏓 Ping endpoint available at http://localhost:${port}/ping`);
});
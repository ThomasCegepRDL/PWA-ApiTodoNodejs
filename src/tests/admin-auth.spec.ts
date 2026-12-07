import { it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { AuthRepository } from '../repositories/auth.repository';
import { BedroomController } from '../controllers/bedroom.controller';
import { ReservationController } from '../controllers/reservation.controller';
import { authRouter } from '../routes/auth.routes';
import { bedroomRouter } from '../routes/bedroom.routes';
import { reservationRouter } from '../routes/reservation.routes';
import { todoRouter } from '../routes/todo.routes';
import { errorHandler } from '../middleware/error.middleware';

const secret = 'admin-auth-test-secret';
const identity = {
  id: 'test-user',
  email: 'admin@example.test',
  firstName: 'Test',
  lastName: 'User',
};

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRouter());
  app.use('/api/bedrooms', bedroomRouter());
  app.use('/api/reservations', reservationRouter());
  app.use('/api/todos', todoRouter());
  app.use(errorHandler);
  return app;
}

it('refuse les requêtes sans JWT sur chaque route réservée aux admins', async () => {
  const app = createApp();
  await request(app).post('/api/auth/logout').expect(401);
  await request(app).get('/api/auth/me').expect(401);
  await request(app).post('/api/bedrooms/createbedroom').expect(401);
  await request(app).get('/api/reservations/getAll').expect(401);
  await request(app).post('/api/reservations/createReservation').expect(401);
  await request(app).patch('/api/reservations/update').expect(401);
  await request(app).patch('/api/reservations/cancel/test-id').expect(401);
  await request(app).get('/api/todos').expect(401);
  await request(app).post('/api/todos').expect(401);
});

it('vérifie le JWT et le rôle actuel en base avant de donner accès', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  let role = 'client';
  let exists = true;
  t.mock.method(AuthRepository.prototype, 'findIdentityAndRoleById', async () =>
    exists ? { ...identity, role } : null
  );
  const app = createApp();
  const token = jwt.sign({ id: identity.id, isAdmin: true }, secret);

  await request(app).post('/api/auth/logout').set('Authorization', 'Bearer invalid').expect(401);
  await request(app).post('/api/auth/logout').set('Authorization', `Basic ${token}`).expect(401);
  await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`).expect(403);
  role = 'admin';
  await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`).expect(200);
  exists = false;
  await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`).expect(401);

  const noId = jwt.sign({ email: identity.email }, secret);
  await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${noId}`).expect(401);
});

it('signale une erreur de base de données au lieu de la traiter comme un refus', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  t.mock.method(AuthRepository.prototype, 'findIdentityAndRoleById', async () => {
    throw new Error('Database unavailable');
  });
  const token = jwt.sign({ id: identity.id }, secret);
  await request(createApp()).post('/api/auth/logout').set('Authorization', `Bearer ${token}`).expect(500);
});

it('laisse les routes Quatrivago accessibles sans JWT avec leurs identifiants', async (t) => {
  const previousAppId = process.env.APP_ID;
  const previousClientId = process.env.CLIENT_ID;
  process.env.APP_ID = 'test-app';
  process.env.CLIENT_ID = 'test-client';
  t.after(() => {
    if (previousAppId === undefined) delete process.env.APP_ID;
    else process.env.APP_ID = previousAppId;
    if (previousClientId === undefined) delete process.env.CLIENT_ID;
    else process.env.CLIENT_ID = previousClientId;
  });

  t.mock.method(BedroomController.prototype, 'getAllBedroomsByQuatrivago', async (_req, res) => {
    res.status(200).json([]);
  });
  t.mock.method(ReservationController.prototype, 'bookByQuatrivago', async (_req, res) => {
    res.status(201).json({});
  });
  const app = createApp();
  await request(app).get('/api/bedrooms/getallbyquatrivago').expect(400);
  await request(app).post('/api/reservations/bookByQuatrivago').expect(400);
  await request(app).get('/api/bedrooms/getallbyquatrivago')
    .set('app_id', 'wrong-app').set('client_id', 'test-client').expect(401);
  await request(app).post('/api/reservations/bookByQuatrivago')
    .set('app_id', 'wrong-app').set('client_id', 'test-client').expect(401);
  await request(app).get('/api/bedrooms/getallbyquatrivago')
    .set('app_id', 'test-app').set('client_id', 'test-client').expect(200);
  await request(app).post('/api/reservations/bookByQuatrivago')
    .set('app_id', 'test-app').set('client_id', 'test-client').expect(201);
});

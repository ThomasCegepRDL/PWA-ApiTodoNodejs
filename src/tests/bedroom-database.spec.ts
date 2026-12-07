import { randomInt } from 'node:crypto';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cron from 'node-cron';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import type { CreateBedroomRequest } from '../types/bedroom.types';

it('crée et conserve une chambre dans la base de l’API avec cron', {
  skip: process.env.RUN_REAL_BEDROOM_TEST === '1'
    ? false
    : 'Définir RUN_REAL_BEDROOM_TEST=1 pour créer une chambre dans la base réelle',
  timeout: 30000,
}, async (t) => {
  const { db } = await import('../db/connection');
  const { bedRooms, bedTypes } = await import('../db/schema');
  const { bedroomRouter } = await import('../routes/bedroom.routes');
  const { errorHandler } = await import('../middleware/error.middleware');
  const { AuthRepository } = await import('../repositories/auth.repository');
  t.after(() => db.$client.end());

  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'bedroom-database-test-secret';
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  t.mock.method(AuthRepository.prototype, 'findIdentityAndRoleById', async () => ({
    id: 'test-admin', email: 'admin@example.test', firstName: 'Test', lastName: 'Admin', role: 'admin',
  }));
  const token = jwt.sign({ id: 'test-admin' }, process.env.JWT_SECRET);

  const [bed] = await db.select().from(bedTypes).limit(1);
  assert.ok(bed, 'La base doit contenir au moins un type de lit');

  const chambre: CreateBedroomRequest = {
    bedroomNumber: randomInt(100, 400),
    bedroomType: 'Standard',
    description: 'Chambre créée par le test cron',
    nbMaxClients: 2,
    sizeInMeterSquare: 25,
    nbBeds: 1,
    bed1: bed.id,
    bed2: bed.id,
    price: 100,
    hotelName: 'Hôtel test',
  };
  const existing = await db.select().from(bedRooms)
    .where(eq(bedRooms.bedroomNumber, chambre.bedroomNumber));
  assert.equal(existing.length, 0, 'Le numéro généré existe déjà ; relancer le test');

  const app = express();
  app.use(express.json());
  app.use('/api/bedrooms', bedroomRouter());
  app.use(errorHandler);

  await new Promise<void>((resolve, reject) => {
    const task = cron.schedule('* * * * * *', async () => {
      task.stop();
      try {
        const response = await request(app)
          .post('/api/bedrooms/createbedroom')
          .set('Authorization', `Bearer ${token}`)
          .send(chambre)
          .expect(201);
        assert.equal(typeof response.body.id, 'string');
        assert.equal(response.body.bedroomNumber, chambre.bedroomNumber);

        const saved = await db.select().from(bedRooms).where(eq(bedRooms.id, response.body.id));
        assert.equal(saved.length, 1);
        assert.equal(saved[0].bedroomNumber, chambre.bedroomNumber);
        assert.equal(saved[0].bedroomType, chambre.bedroomType);
        assert.equal(saved[0].bed1, bed.id);
        assert.equal(saved[0].bed2, bed.id);
        t.diagnostic(`Chambre conservée : numéro ${chambre.bedroomNumber}, id ${response.body.id}`);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
    t.after(() => task.destroy());
  });
});

import { it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cron from 'node-cron';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { bedroomRouter } from '../routes/bedroom.routes';
import { errorHandler } from '../middleware/error.middleware';
import { BedroomRepository } from '../repositories/bedroom.repository';
import { AuthRepository } from '../repositories/auth.repository';
import type { Bedroom, CreateBedroomRequest } from '../types/bedroom.types';

it('crée une chambre puis refuse un numéro déjà utilisé avec cron', { timeout: 10000 }, async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'bedroom-test-secret';
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  t.mock.method(AuthRepository.prototype, 'findIdentityAndRoleById', async () => ({
    id: 'test-admin', email: 'admin@example.test', firstName: 'Test', lastName: 'Admin', role: 'admin',
  }));
  const token = jwt.sign({ id: 'test-admin' }, process.env.JWT_SECRET);
  const app = express();
  app.use(express.json());
  app.use('/api/bedrooms', bedroomRouter());
  app.use(errorHandler);

  const chambres: Bedroom[] = [];
  t.mock.method(BedroomRepository.prototype, 'findByNumber', async (numero: number) =>
    chambres.find((chambre) => chambre.bedroomNumber === numero) ?? null
  );
  const creation = t.mock.method(BedroomRepository.prototype, 'create', async (chambre: Bedroom) => {
    chambres.push(chambre);
    return chambre;
  });

  const chambre: CreateBedroomRequest = {
    bedroomNumber: 101,
    bedroomType: 'type-test',
    description: 'Chambre de test',
    nbMaxClients: 2,
    sizeInMeterSquare: 25,
    nbBeds: 1,
    bed1: 'lit-test',
    price: 100,
    hotelName: 'Hôtel test',
  };

  await new Promise<void>((resolve, reject) => {
    const task = cron.schedule('* * * * * *', async () => {
      task.stop();
      try {
        const succes = await request(app)
          .post('/api/bedrooms/createbedroom')
          .set('Authorization', `Bearer ${token}`)
          .send(chambre)
          .expect(201);
        assert.ok(succes.body.id);
        assert.equal(succes.body.bedroomNumber, chambre.bedroomNumber);
        assert.equal(succes.body.bed2, null);

        const echec = await request(app)
          .post('/api/bedrooms/createbedroom')
          .set('Authorization', `Bearer ${token}`)
          .send(chambre)
          .expect(400);
        assert.equal(echec.body.error, 'Bedroom with number 101 already exists');
        assert.equal(creation.mock.callCount(), 1);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
    t.after(() => task.destroy());
  });
});

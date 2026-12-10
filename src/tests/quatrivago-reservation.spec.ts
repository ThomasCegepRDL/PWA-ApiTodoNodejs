import { it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Reservation } from '../types/reservation.types';

it('crée une réservation avec une réduction Quatrivago de 15%', {
  skip: process.env.RUN_QUATRIVAGO_TEST === '1'
    ? false
    : 'Définir RUN_QUATRIVAGO_TEST=1 pour tester la réservation Quatrivago',
  timeout: 10000,
}, async (t) => {
  const { db } = await import('../db/connection');
  const { reservations } = await import('../db/schema');
  const { ReservationRepository } = await import('../repositories/reservation.repository');
  t.after(() => db.$client.end());

  const repository = new ReservationRepository();

  // Créer une réservation test
  const reservationId = randomUUID();
  const bedroomId = randomUUID();
  const originalPrice = 100;
  const discountPercentage = 15;
  const expectedPrice = originalPrice * (1 - discountPercentage / 100); // 85

  const reservationData: Reservation = {
    id: reservationId,
    bedroomId,
    nbClients: 2,
    userId: 'some-user-id', // Sera remplacé par l'ID Quatrivago
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-01-20'),
    isCanceled: false,
    transactionId: null,
    status: 'confirmed',
    totalPrice: originalPrice,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Réserver avec Quatrivago
  const result = await repository.bookByQuatrivago(reservationData, discountPercentage);

  // Vérifier que la réservation a été créée avec l'ID utilisateur Quatrivago
  assert.equal(
    result.userId,
    'b3e430fc-f433-11f1-987f-0237cb5f6f3d',
    'L\'ID utilisateur doit être celui de Quatrivago'
  );

  // Vérifier que la réduction a été appliquée
  assert.equal(
    result.totalPrice,
    expectedPrice,
    `Le prix doit être réduit de ${discountPercentage}% (attendu: ${expectedPrice}, reçu: ${result.totalPrice})`
  );

  // Vérifier que les autres champs sont conservés
  assert.equal(result.bedroomId, bedroomId, 'L\'ID de chambre doit être préservé');
  assert.equal(result.nbClients, 2, 'Le nombre de clients doit être préservé');
  assert.equal(result.status, 'confirmed', 'Le statut doit être préservé');

  // Vérifier que la réservation est effectivement dans la base de données
  const saved = await db.select().from(reservations)
    .where(eq(reservations.userId, 'b3e430fc-f433-11f1-987f-0237cb5f6f3d'))
    .limit(1);

  assert.ok(saved.length > 0, 'La réservation doit être sauvegardée dans la base de données');
  assert.equal(
    saved[0].totalPrice,
    expectedPrice,
    'Le prix dans la base de données doit être réduit'
  );

  t.diagnostic(`✓ Réservation Quatrivago créée: ID=${saved[0].id}, prix original=${originalPrice}, prix réduit=${saved[0].totalPrice}`);
});

import {db} from '../db/connection'
import {Reservation, CreateReservationRequest, UpdateReservationRequest, CancelReservationRequest} from '../types/reservation.types'
import {reservations} from '../db/schema'
import {eq} from "drizzle-orm";


export class ReservationRepository {
  async findAll(): Promise<Reservation[]> {
    const result = await db.select().from(reservations);
    return result.map(this.mapReservation).filter((reservation): reservation is Reservation => reservation !== null);
  }

  async create(reservationData: Reservation): Promise<CreateReservationRequest> {
    await db.insert(reservations).values(reservationData);
    return this.mapReservation(reservationData);
  }

  async findById(id: string): Promise<Reservation | null> {
    const result = await db.select().from(reservations).where(eq(reservations.id, id));
    return this.mapReservation(result[0] ?? null);
  }
  
  async update(id: string, updatedData: UpdateReservationRequest): Promise<Reservation | null> {
    const existingReservation = await this.findById(id);
    if (!existingReservation) {
      return null;
    }
    await db.update(reservations).set(updatedData).where(eq(reservations.id, id));
    return this.findById(id);
  }

  async cancelReservation(id: string): Promise<Reservation | null> {
    const existingReservation = await this.findById(id);
    if (!existingReservation) {
      return null;
    }
    await db.update(reservations).set({ isCanceled: true }).where(eq(reservations.id, id));
    return this.findById(id);
  }

  async bookByQuatrivago(reservationData: Reservation, discountPercentage: number = 15): Promise<CreateReservationRequest> {
    const discountedReservation = {
      ...reservationData,
      userId: 'b3e430fc-f433-11f1-987f-0237cb5f6f3d',
      totalPrice: reservationData.totalPrice * (1 - discountPercentage / 100)
    };
    await db.insert(reservations).values(discountedReservation);
    return this.mapReservation(discountedReservation); 
  }
  

    private mapReservation(reservation: (typeof reservations.$inferSelect)): Reservation {
        if (!reservation) throw new Error("Failed to map reservation");
        return {
            id: reservation.id,
            bedroomId: reservation.bedroomId,
            nbClients: reservation.nbClients,
            userId: reservation.userId,
            startDate: reservation.startDate,
            endDate: reservation.endDate,
            isCanceled: reservation.isCanceled,
            transactionId: reservation.transactionId,
            status: reservation.status,
            totalPrice: reservation.totalPrice,
            createdAt: reservation.createdAt,
            updatedAt: reservation.updatedAt
        };
    }


}
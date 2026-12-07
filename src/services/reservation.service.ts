import {Reservation, CreateReservationRequest, ReservationResponse, UpdateReservationRequest, CancelReservationRequest} from '../types/reservation.types';
import {ReservationRepository} from '../repositories/reservation.repository';
import {AppError} from '../errors/AppError';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from '../errors/ValidationError';

const reservationRepository = new ReservationRepository();

export class ReservationService {

  async getAllReservations(): Promise<Reservation[]> {
    return reservationRepository.findAll();
  }

  async createReservation(reservation: CreateReservationRequest): Promise<ReservationResponse> {
    const existingReservation = await reservationRepository.findAll();
    //Le fonction some vérifie si au moins une réservation existante chevauche les dates de la nouvelle réservation
    //Elle retourne true si une telle réservation est trouvée, sinon false
    if (existingReservation.some(r => r.bedroomId === reservation.bedroomId && r.startDate <= reservation.endDate && r.endDate >= reservation.startDate)) {
      throw new ValidationError(`Reservation for bedroom ${reservation.bedroomId} already exists for the given dates`);
    }

    const newReservationId = uuidv4();
    const now = new Date();

    const newReservation: Reservation = {
      ...reservation,
      id: newReservationId,
      startDate: new Date(reservation.startDate),
      endDate: new Date(reservation.endDate),
      isCanceled: false,
      transactionId: null,
      status: "pending",
      createdAt: now,
      updatedAt: now
    };
    await reservationRepository.create(newReservation);
    return newReservation;
  }


  async getReservationById(id: string): Promise<Reservation | null> {
    return reservationRepository.findById(id);
  }

  async updateReservation(id: string, updatedData: UpdateReservationRequest): Promise<Reservation | null> {
    const existingReservation = await reservationRepository.findById(id);
    if (!existingReservation) {
      throw new AppError(`Reservation with id ${id} not found`, { statusCode: 404 });
    }
    return reservationRepository.update(id, updatedData);
  }

  async cancelReservation(id: string): Promise<Reservation | null> {
    const existingReservation = await reservationRepository.findById(id);
    if (!existingReservation) {
      throw new AppError(`Reservation with id ${id} not found`, { statusCode: 404 });
    }
    return reservationRepository.cancelReservation(id);
  }

  async bookByQuatrivago(reservation: CreateReservationRequest, discountPercentage: number = 15): Promise<ReservationResponse> {
    const newReservationId = uuidv4();
    const now = new Date();

    const newReservation: Reservation = {
      ...reservation,
      id: newReservationId,
      startDate: new Date(reservation.startDate),
      endDate: new Date(reservation.endDate),
      isCanceled: false,
      transactionId: null,
      status: "pending",
      totalPrice: reservation.totalPrice * (1 - discountPercentage / 100),
      createdAt: now,
      updatedAt: now
    };
    await reservationRepository.bookByQuatrivago(newReservation, discountPercentage);
    return newReservation;
  }
  
}

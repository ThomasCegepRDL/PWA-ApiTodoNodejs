import { Request, Response, NextFunction } from 'express';
import { CreateReservationRequest, ReservationResponse } from '../types/reservation.types';
import { ReservationService } from '../services/reservation.service';
import { AppError } from '../errors/AppError';
import { AuthentificationError } from '../errors/AuthError';
import { ValidationError } from '../errors/ValidationError';

const reservationService = new ReservationService();

export class ReservationController {
  async getAllReservations(req: Request, res: Response, next: NextFunction) {
    try {
      const reservations = await reservationService.getAllReservations();
      res.status(200).json(reservations);
    } catch (error) {
      next(error);
    }
  }

    async createReservation(req: Request, res: Response, next: NextFunction) {
        try {
            if (!req.user) {
              return next(new AuthentificationError("Unauthorized"));
            }

            const reservationData = {
                ...req.body,
                userId: req.user.id,
                } as CreateReservationRequest;
            const newReservation: ReservationResponse = await reservationService.createReservation(reservationData);
            res.status(201).json(newReservation);
        } catch (error) {
            if (error instanceof ValidationError) {
                return next(new AppError(error.message, { statusCode: 400 }));
            }
            next(error);
        }
    }

  async getReservationById(req: Request, res: Response, next: NextFunction) {
    try {
      const reservationId = req.params.id as string;
      const reservation = await reservationService.getReservationById(reservationId);
      if (!reservation) {
        return next(new AppError(`Reservation with id ${reservationId} not found`, { statusCode: 404 }));
      }
      res.status(200).json(reservation);
    } catch (error) {
      next(error);
    }

  }

  async updateReservation(req: Request, res: Response, next: NextFunction) {
    try {
      const reservationId = req.params.id as string;
      const updatedData = req.body;
      const updatedReservation = await reservationService.updateReservation(reservationId, updatedData);
      if (!updatedReservation) {
        return next(new AppError(`Reservation with id ${reservationId} not found`, { statusCode: 404 }));
      }
      res.status(200).json(updatedReservation);
    } catch (error) {
      next(error);
    }
  }

  async cancelReservation(req: Request, res: Response, next: NextFunction) {
    try {
      const reservationId = req.params.id as string;
      const canceledReservation = await reservationService.cancelReservation(reservationId);
      if (!canceledReservation) {
        return next(new AppError(`Reservation with id ${reservationId} not found`, { statusCode: 404 }));
      }
      res.status(200).json(canceledReservation);
    } catch (error) {
      next(error);
    }
  }

  async bookByQuatrivago(req: Request, res: Response, next: NextFunction) {
    try {
      const reservationData = req.body as CreateReservationRequest;
      const newReservation = await reservationService.bookByQuatrivago(reservationData);
      res.status(201).json(newReservation);
    } catch (error) {
      next(error);
    }
  }
}
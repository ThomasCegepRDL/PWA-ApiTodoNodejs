import {Router} from "express";
import {ReservationController} from "../controllers/reservation.controller";
import { apiMiddleware } from "../middleware/api.middleware";

export const reservationRouter = (): Router => {
  const router = Router();
  const reservationController = new ReservationController();
  router.get("/getAll", reservationController.getAllReservations.bind(reservationController));
  router.post("/createReservation", reservationController.createReservation.bind(reservationController));
  router.patch("/update", reservationController.updateReservation.bind(reservationController));
  router.patch("/cancel/:id", reservationController.cancelReservation.bind(reservationController));
  router.post("/bookByQuatrivalgo", apiMiddleware,reservationController.bookByQuatrivago.bind(reservationController));

  return router;
};
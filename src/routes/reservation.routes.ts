import {Router} from "express";
import {ReservationController} from "../controllers/reservation.controller";
import { apiMiddleware } from "../middleware/api.middleware";
import { authenticateAdmin, authenticate } from "../middleware/auth.middleware";

export const reservationRouter = (): Router => {
  const router = Router();
  const reservationController = new ReservationController();
  router.get("/getAll", authenticateAdmin, reservationController.getAllReservations.bind(reservationController));
  router.post("/createReservation", authenticate, reservationController.createReservation.bind(reservationController));
  router.patch("/update", authenticateAdmin, reservationController.updateReservation.bind(reservationController));
  router.patch("/cancel/:id", authenticateAdmin, reservationController.cancelReservation.bind(reservationController));
  router.post("/bookByQuatrivago", apiMiddleware,reservationController.bookByQuatrivago.bind(reservationController));

  return router;
};
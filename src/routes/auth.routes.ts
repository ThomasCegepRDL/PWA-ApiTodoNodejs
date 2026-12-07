import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticateAdmin } from "../middleware/auth.middleware";

export const authRouter = (): Router => {
  
  const router = Router();
  const authController = new AuthController();

  router.post("/register", authController.register);
  router.post("/login", authController.login);
  router.post("/logout", authenticateAdmin, authController.logout);
  router.get("/me", authenticateAdmin, authController.me);

  return router;
};
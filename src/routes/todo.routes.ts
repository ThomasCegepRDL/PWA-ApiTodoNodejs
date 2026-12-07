import { Router } from "express";
import { TodoController } from "../controllers/todo.controller";
import { authenticateAdmin } from "../middleware/auth.middleware";

export const todoRouter = (): Router => {
  const router = Router();
  const todoController = new TodoController();

  router.get("/", authenticateAdmin, todoController.getAllTodos);
  router.post("/", authenticateAdmin, todoController.createTodo);

  return router;
};

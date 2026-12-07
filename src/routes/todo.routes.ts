import { Router } from "express";
import { TodoController } from "../controllers/todo.controller";

export const todoRouter = (): Router => {
  const router = Router();
  const todoController = new TodoController();

  router.get("/", todoController.getAllTodos);
  router.post("/", todoController.createTodo);

  return router;
};

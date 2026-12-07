import {Router} from "express";
import {BedroomController} from "../controllers/bedroom.controller";
import { apiMiddleware } from "../middleware/api.middleware";

export const bedroomRouter = (): Router => {
  const router = Router();
  const bedroomController = new BedroomController();

  router.get("/getall", bedroomController.getAllBedrooms);
  router.get("/getbyid/:id", bedroomController.getBedroomById);
  router.get("/getbytype/:type", bedroomController.getBedroomByType);
  router.post("/createbedroom", bedroomController.createBedroom);
  router.get("/getallbyquatrivago", apiMiddleware, bedroomController.getAllBedroomsByQuatrivago);

  return router;
};

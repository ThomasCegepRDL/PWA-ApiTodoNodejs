import {Bedroom, BedroomResponse, CreateBedroomRequest} from "../types/bedroom.types";
import {BedroomRepository} from "../repositories/bedroom.repository";
import {AppError} from "../errors/AppError";
import { BedroomService } from "../services/bedroom.service";
import { Request, Response, NextFunction } from "express";

const bedroomService = new BedroomService();

export class BedroomController {
    async getBedroomById(req: Request, res: Response, next: NextFunction) {
        try {
            const bedroomId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const bedroom = await bedroomService.getBedroomById(bedroomId);
            if (!bedroom) {
                return next(new AppError(`Bedroom with ID ${bedroomId} not found`));
            }
            res.status(200).json(bedroom);
        } catch (error) {
            next(error);
        }
    }

    async getAllBedrooms(req: Request, res: Response, next: NextFunction) {
        try {
            const bedrooms = await bedroomService.getAllBedrooms();
            res.status(200).json(bedrooms);
        } catch (error) {
            next(error);
        }
    }

    async createBedroom(req: Request, res: Response, next: NextFunction) {
        try {
            const bedroomData = req.body as CreateBedroomRequest;
            const newBedroom = await bedroomService.createBedroom(bedroomData);
            res.status(201).json(newBedroom);
        } catch (error) {
            next(error);
        }   
    }

    async getBedroomByType(req: Request, res: Response, next: NextFunction) {
        try {
            const bedroomType = Array.isArray(req.params.type) ? req.params.type[0] : req.params.type;
            const bedroom = await bedroomService.getBedroomByType(bedroomType);
            if (!bedroom) {
                return next(new AppError(`Bedroom with type ${bedroomType} not found`));
            }
            res.status(200).json(bedroom);
        } catch (error) {
            next(error);
        }
    }

    async getBedroomByBedType(req: Request, res: Response, next: NextFunction) {
        try {
            const bedroomType = Array.isArray(req.params.type) ? req.params.type[0] : req.params.type;
            const bedroom = await bedroomService.getBedroomByBedType(bedroomType);
            if (!bedroom) {
                return next(new AppError(`Bedroom with bed type ${bedroomType} not found`));
            }
            res.status(200).json(bedroom);
        } catch (error) {
            next(error);
        }
    }

    async getAllBedroomsByQuatrivago(req: Request, res: Response, next: NextFunction) {
        try {
            const bedroomType = Array.isArray(req.params.type) ? req.params.type[0] : req.params.type;
            const bedrooms = await bedroomService.getAllBedroomsByQuatrivago(bedroomType);
            res.status(200).json(bedrooms);
        } catch (error) {
            next(error);
        }
    }

    async getAllAvailableBedrooms(req: Request, res: Response, next: NextFunction) {
        try {
            const start = new Date(req.body.startDate as string);
            const end = new Date(req.body.endDate as string);
            const bedrooms = await bedroomService.getAllAvailableBedroom(start, end);
            res.status(200).json(bedrooms);
        } catch (error) {
            next(error);
        }
    }
}
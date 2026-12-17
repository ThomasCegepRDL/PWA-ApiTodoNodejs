import {Bedroom, BedroomResponse, CreateBedroomRequest} from "../types/bedroom.types";
import {BedroomRepository} from "../repositories/bedroom.repository";
import {AppError} from "../errors/AppError";
import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from "../errors/ValidationError";

const bedroomRepository = new BedroomRepository();

export class BedroomService {

    async getAllBedrooms(): Promise<Bedroom[]> {
        return bedroomRepository.findAll();
    }

    async getBedroomById(id: string): Promise<Bedroom | null> {
        return bedroomRepository.findById(id);
    }

    async getBedroomByNumber(bedroomNumber: number): Promise<Bedroom | null> {
        return bedroomRepository.findByNumber(bedroomNumber);
    }

    async getBedroomByType(bedroomType: string): Promise<Bedroom | null> {
        return bedroomRepository.findByType(bedroomType);
    }

    async getBedroomByBedType(bedroomType: string): Promise<Bedroom | null> {
        return bedroomRepository.findByBedType(bedroomType);
    }

    async createBedroom(bedroom: CreateBedroomRequest): Promise<BedroomResponse> {
        const existingBedroom = await bedroomRepository.findByNumber(bedroom.bedroomNumber);
        if (existingBedroom) {
            throw new ValidationError(`Bedroom with number ${bedroom.bedroomNumber} already exists`);
        }

        const newBedroomId = uuidv4();
        const now = new Date();

        const newBedroom: Bedroom = {
            ...bedroom,
            bed2: bedroom.bed2 ?? null,
            id: newBedroomId,
            createdAt: now,
            updatedAt: now
        };

        const savedBedroom = await bedroomRepository.create(newBedroom);

        return savedBedroom;
    }

    async getAllBedroomsByQuatrivago(bedroomType: string): Promise<Bedroom[]> {
        return bedroomRepository.findAllByQuatrivago(bedroomType);
    }

    async getAllAvailableBedroom(startDate: Date, endDate: Date): Promise<Bedroom[]> {
        return bedroomRepository.getAllAvailableBedroom(startDate, endDate);
    }
}
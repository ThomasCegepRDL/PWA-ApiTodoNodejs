import {db} from '../db/connection'
import {Bedroom, BedroomResponse} from '../types/bedroom.types'
import {bedRooms, bedTypes, reservations} from '../db/schema'
import {eq} from "drizzle-orm";
import { notExists } from 'drizzle-orm';
import { and } from 'drizzle-orm';
import { gt } from 'drizzle-orm';
import { lt } from 'drizzle-orm';

export class BedroomRepository {
    async findAll(): Promise<Bedroom[]> {
        const result = await db.select().from(bedRooms);
        return result.map(this.mapBedroom).filter((bedroom): bedroom is Bedroom => bedroom !== null);
    }

    async findById(id: string): Promise<Bedroom | null> {
        const result = await db.select().from(bedRooms).where(eq(bedRooms.id, id));
        return this.mapBedroom(result[0] ?? null);
    }

    async findByBedType(bedroomType: string): Promise<Bedroom | null> {
        const result = await db.select().from(bedRooms).where(eq(bedRooms.bedroomType, bedroomType));
        return this.mapBedroom(result[0] ?? null);
    }

    async findByNumber(bedroomNumber: number): Promise<Bedroom | null> {
      const result = await db.select().from(bedRooms).where(eq(bedRooms.bedroomNumber, bedroomNumber));
      return this.mapBedroom(result[0] ?? null);
    }

    async findByType(bedroomType: string): Promise<Bedroom | null> {
      const result = await db.select().from(bedRooms).where(eq(bedRooms.bedroomType, bedroomType));
      return this.mapBedroom(result[0] ?? null);
    }

    // converasion avec chatGPT :https://chatgpt.com/share/6afb1e6a-92f0-83e8-81a3-1d324d784e40 pour cette methode
    private mapBedroom(bedroom: (typeof bedRooms.$inferSelect) | null): Bedroom | null {
        if (!bedroom) {
            return null;
        }

        return {
            ...bedroom,
            bed2: bedroom.bed2 ?? '',
        } as Bedroom;
    }

    async create(bedroom: Bedroom): Promise<BedroomResponse> {
        await db.insert(bedRooms).values(bedroom);
        return this.mapToBedroomResponse(bedroom);
    }

    private mapToBedroomResponse(bedroom: Bedroom): BedroomResponse {
        return {
            id: bedroom.id,
            bedroomNumber: bedroom.bedroomNumber,
            bedroomType: bedroom.bedroomType,
            description: bedroom.description,
            nbMaxClients: bedroom.nbMaxClients,
            sizeInMeterSquare: bedroom.sizeInMeterSquare,
            nbBeds: bedroom.nbBeds,
            bed1: bedroom.bed1,
            bed2: bedroom.bed2,
            price: bedroom.price,
            hotelName: bedroom.hotelName,
            createdAt: bedroom.createdAt,
            updatedAt: bedroom.updatedAt,
        };
    }

    async findAllByQuatrivago(bedroomType: string): Promise<Bedroom[]> {
        const result = await db.select().from(bedRooms).where(eq(bedRooms.bedroomType, bedroomType));
        return result.map(this.mapBedroom).filter((bedroom): bedroom is Bedroom => bedroom !== null);
    }

    async findBedroomTypeById(id: string): Promise<string> {
        const result = await db.select().from(bedTypes).where(eq(bedTypes.id, id));
        return result[0]?.description ?? '';
    }

    async findBedTypeById(id: string): Promise<string> {
        const result = await db.select().from(bedTypes).where(eq(bedTypes.id, id));
        return result[0]?.description ?? '';
    }

    async getAllAvailableBedroom(start: Date, end: Date): Promise<Bedroom[]> {
    const bedroomList = await db.select().from(bedRooms).where(notExists(db.select().from(reservations).where(and(eq(reservations.bedroomId, bedRooms.id), lt(reservations.startDate, end), gt(reservations.endDate, start)))));

    const result = await Promise.all(
      bedroomList.map(async x => ({
        ...x,
        price: x.price - (x.price / 100 * 10),
        bedroomType: await this.findBedroomTypeById(x.bedroomType),
        bed1: await this.findBedTypeById(x.bed1),
        bed2: x.bed2 ? await this.findBedTypeById(x.bed2) : ''
      }))
    );
    return result;
  }

}
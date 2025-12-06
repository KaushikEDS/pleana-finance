import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy } from '@nestjs/microservices';
import {
  WheelchairAvailability,
  WheelchairAvailabilityDocument,
} from '../schemas/wheelchair-availability.schema';
import { UpdateWheelchairDto } from '../dto/update-wheelchair.dto';

@Injectable()
export class WheelchairService {
  constructor(
    @InjectModel(WheelchairAvailability.name)
    private wheelchairModel: Model<WheelchairAvailabilityDocument>,
    @Inject('NATS_CLIENT') private natsClient: ClientProxy,
  ) {}

  async update(updateWheelchairDto: UpdateWheelchairDto): Promise<WheelchairAvailability> {
    const { busId, tripId, availableSeats, updatedBy } = updateWheelchairDto;

    const wheelchair = await this.wheelchairModel
      .findOneAndUpdate(
        { busId, tripId },
        { availableSeats, updatedBy, updatedAt: new Date() },
        { new: true, upsert: true },
      )
      .exec();

    // Publish to NATS for real-time updates
    this.natsClient.emit('wheelchair.availability.update', {
      busId,
      tripId,
      availableSeats,
      updatedAt: wheelchair.updatedAt,
    });

    return wheelchair;
  }

  async findByBusId(busId: string): Promise<WheelchairAvailability> {
    const wheelchair = await this.wheelchairModel
      .findOne({ busId })
      .sort({ updatedAt: -1 })
      .exec();

    if (!wheelchair) {
      throw new NotFoundException(
        `Wheelchair availability for bus ${busId} not found`,
      );
    }

    return wheelchair;
  }

  async findByTripId(tripId: string): Promise<WheelchairAvailability> {
    const wheelchair = await this.wheelchairModel.findOne({ tripId }).exec();

    if (!wheelchair) {
      throw new NotFoundException(
        `Wheelchair availability for trip ${tripId} not found`,
      );
    }

    return wheelchair;
  }

  async findByBusAndTrip(
    busId: string,
    tripId: string,
  ): Promise<WheelchairAvailability | null> {
    return this.wheelchairModel.findOne({ busId, tripId }).exec();
  }

  async findMultipleByBusIds(busIds: string[]): Promise<WheelchairAvailability[]> {
    return this.wheelchairModel
      .find({ busId: { $in: busIds } })
      .sort({ updatedAt: -1 })
      .exec();
  }
}

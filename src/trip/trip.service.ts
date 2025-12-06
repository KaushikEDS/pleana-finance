import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Trip, TripDocument, TripStatus } from '../schemas/trip.schema';
import { CreateTripDto } from '../dto/create-trip.dto';
import { UpdateTripDto } from '../dto/update-trip.dto';

@Injectable()
export class TripService {
  constructor(@InjectModel(Trip.name) private tripModel: Model<TripDocument>) {}

  async create(createTripDto: CreateTripDto): Promise<Trip> {
    const trip = new this.tripModel(createTripDto);
    return trip.save();
  }

  async findAll(routeId?: string, status?: TripStatus): Promise<Trip[]> {
    const filter: any = {};
    if (routeId) filter.routeId = routeId;
    if (status) filter.status = status;

    return this.tripModel
      .find(filter)
      .populate('busId')
      .populate('routeId')
      .sort({ scheduledDepartureTime: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Trip> {
    const trip = await this.tripModel
      .findById(id)
      .populate('busId')
      .populate('routeId')
      .populate('estimatedArrivalTimes.stopId')
      .exec();

    if (!trip) {
      throw new NotFoundException(`Trip with ID ${id} not found`);
    }
    return trip;
  }

  async update(id: string, updateTripDto: UpdateTripDto): Promise<Trip> {
    const trip = await this.tripModel
      .findByIdAndUpdate(id, updateTripDto, { new: true })
      .populate('busId')
      .populate('routeId')
      .exec();

    if (!trip) {
      throw new NotFoundException(`Trip with ID ${id} not found`);
    }

    return trip;
  }

  async remove(id: string): Promise<void> {
    const result = await this.tripModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Trip with ID ${id} not found`);
    }
  }

  async findActiveTripsForRoute(routeId: string): Promise<Trip[]> {
    const now = new Date();
    return this.tripModel
      .find({
        routeId,
        status: { $in: [TripStatus.SCHEDULED, TripStatus.IN_PROGRESS] },
        scheduledDepartureTime: { $lte: new Date(now.getTime() + 2 * 60 * 60 * 1000) },
      })
      .populate('busId')
      .sort({ scheduledDepartureTime: 1 })
      .limit(5)
      .exec();
  }

  async findTripByBusId(busId: string): Promise<Trip[]> {
    return this.tripModel
      .find({ busId, status: TripStatus.IN_PROGRESS })
      .populate('routeId')
      .exec();
  }
}

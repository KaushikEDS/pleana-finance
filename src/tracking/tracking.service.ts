import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { BusLocation, BusLocationDocument } from '../schemas/bus-location.schema';
import { UpdateLocationDto } from '../dto/update-location.dto';
import { Subject } from 'rxjs';

export interface BusTrackingData {
  busId: string;
  busNumber: string;
  tripId: string;
  routeCode: string;
  routeName: string;
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  nextStopId?: string;
  nextStopName?: string;
  distanceToArrival: number; // in km
  durationToArrival: number; // in minutes
  wheelchairSeats: number;
  timestamp: Date;
}

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);
  private readonly connections = new Map<string, Subject<BusTrackingData>>();

  constructor(
    @InjectModel(BusLocation.name)
    private busLocationModel: Model<BusLocationDocument>,
    @Inject('NATS_CLIENT') private natsClient: ClientProxy,
  ) {}

  async updateLocation(updateLocationDto: UpdateLocationDto): Promise<BusLocation> {
    const location = new this.busLocationModel({
      ...updateLocationDto,
      timestamp: new Date(),
    });

    const savedLocation = await location.save();

    // Publish to NATS for real-time broadcasting
    this.natsClient.emit('bus.location.update', {
      busId: updateLocationDto.busId,
      tripId: updateLocationDto.tripId,
      latitude: updateLocationDto.latitude,
      longitude: updateLocationDto.longitude,
      currentStopId: updateLocationDto.currentStopId,
      nextStopId: updateLocationDto.nextStopId,
      timestamp: savedLocation.timestamp,
    });

    this.logger.log(`Location updated for bus ${updateLocationDto.busId}`);

    return savedLocation;
  }

  async getLatestLocation(busId: string): Promise<BusLocation | null> {
    return this.busLocationModel
      .findOne({ busId })
      .sort({ timestamp: -1 })
      .exec();
  }

  async getLocationHistory(
    busId: string,
    tripId?: string,
    limit = 50,
  ): Promise<BusLocation[]> {
    const filter: any = { busId };
    if (tripId) filter.tripId = tripId;

    return this.busLocationModel
      .find(filter)
      .sort({ timestamp: -1 })
      .limit(limit)
      .exec();
  }

  // SSE connection management
  createConnection(stopId: string): Subject<BusTrackingData> {
    const subject = new Subject<BusTrackingData>();
    const key = `stop-${stopId}`;
    this.connections.set(key, subject);
    this.logger.log(`SSE connection created for stop ${stopId}`);
    return subject;
  }

  removeConnection(stopId: string): void {
    const key = `stop-${stopId}`;
    const subject = this.connections.get(key);
    if (subject) {
      subject.complete();
      this.connections.delete(key);
      this.logger.log(`SSE connection removed for stop ${stopId}`);
    }
  }

  broadcastToStop(stopId: string, data: BusTrackingData): void {
    const key = `stop-${stopId}`;
    const subject = this.connections.get(key);
    if (subject) {
      subject.next(data);
    }
  }

  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Estimate duration based on distance (assuming average speed of 30 km/h)
  calculateDuration(distanceKm: number): number {
    const avgSpeedKmh = 30;
    return (distanceKm / avgSpeedKmh) * 60; // Convert to minutes
  }
}

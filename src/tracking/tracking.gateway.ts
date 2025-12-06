import { Injectable, Logger, OnModuleInit, Controller } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Inject } from '@nestjs/common';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';
import { TrackingService, BusTrackingData } from './tracking.service';
import { Trip, TripDocument } from '../schemas/trip.schema';
import { Route, RouteDocument } from '../schemas/route.schema';
import { Bus, BusDocument } from '../schemas/bus.schema';
import { Stop, StopDocument } from '../schemas/stop.schema';
import {
  WheelchairAvailability,
  WheelchairAvailabilityDocument,
} from '../schemas/wheelchair-availability.schema';

@Controller()
export class TrackingGateway implements OnModuleInit {
  private readonly logger = new Logger(TrackingGateway.name);

  constructor(
    @Inject('NATS_CLIENT') private natsClient: ClientProxy,
    private trackingService: TrackingService,
    @InjectModel(Trip.name) private tripModel: Model<TripDocument>,
    @InjectModel(Route.name) private routeModel: Model<RouteDocument>,
    @InjectModel(Bus.name) private busModel: Model<BusDocument>,
    @InjectModel(Stop.name) private stopModel: Model<StopDocument>,
    @InjectModel(WheelchairAvailability.name)
    private wheelchairModel: Model<WheelchairAvailabilityDocument>,
  ) {}

  async onModuleInit() {
    // Connect to NATS
    await this.natsClient.connect();
    this.logger.log('Connected to NATS');
  }

  @EventPattern('bus.location.update')
  async handleLocationUpdate(@Payload() data: any) {
    try {
      this.logger.log(`Processing location update for bus ${data.busId}`);

      // Get trip details
      const trip = await this.tripModel
        .findById(data.tripId)
        .populate('routeId')
        .exec();

      if (!trip) {
        this.logger.warn(`Trip ${data.tripId} not found`);
        return;
      }

      // Get bus details
      const bus = await this.busModel.findById(data.busId).exec();
      if (!bus) {
        this.logger.warn(`Bus ${data.busId} not found`);
        return;
      }

      // Get route with stops
      const route = await this.routeModel
        .findById(trip.routeId)
        .populate('stops.stopId')
        .exec();

      if (!route) {
        this.logger.warn(`Route not found for trip ${data.tripId}`);
        return;
      }

      // Get wheelchair availability
      const wheelchair = await this.wheelchairModel
        .findOne({ busId: data.busId, tripId: data.tripId })
        .exec();

      // Process each stop on the route and broadcast updates
      for (const routeStop of route.stops) {
        const stop = routeStop.stopId as any;

        if (stop && stop._id) {
          const distance = this.trackingService.calculateDistance(
            data.latitude,
            data.longitude,
            stop.latitude,
            stop.longitude,
          );

          const duration = this.trackingService.calculateDuration(distance);

          const trackingData: BusTrackingData = {
            busId: bus._id.toString(),
            busNumber: bus.busNumber,
            tripId: trip._id.toString(),
            routeCode: route.routeCode,
            routeName: route.routeName,
            currentLocation: {
              latitude: data.latitude,
              longitude: data.longitude,
            },
            nextStopId: data.nextStopId,
            nextStopName: stop.stopName,
            distanceToArrival: parseFloat(distance.toFixed(2)),
            durationToArrival: Math.round(duration),
            wheelchairSeats: wheelchair?.availableSeats || 0,
            timestamp: data.timestamp || new Date(),
          };

          // Broadcast to clients subscribed to this stop
          this.trackingService.broadcastToStop(stop._id.toString(), trackingData);
        }
      }

      this.logger.log(`Location update processed for bus ${data.busId}`);
    } catch (error) {
      this.logger.error('Error handling location update:', error);
    }
  }

  @EventPattern('wheelchair.availability.update')
  async handleWheelchairUpdate(@Payload() data: any) {
    try {
      this.logger.log(
        `Processing wheelchair update for bus ${data.busId}, trip ${data.tripId}`,
      );

      // Trigger location update to refresh all tracking data with new wheelchair info
      const latestLocation = await this.trackingService.getLatestLocation(
        data.busId,
      );

      if (latestLocation) {
        await this.handleLocationUpdate({
          busId: data.busId,
          tripId: data.tripId,
          latitude: latestLocation.latitude,
          longitude: latestLocation.longitude,
          currentStopId: latestLocation.currentStopId,
          nextStopId: latestLocation.nextStopId,
          timestamp: new Date(),
        });
      }
    } catch (error) {
      this.logger.error('Error handling wheelchair update:', error);
    }
  }
}


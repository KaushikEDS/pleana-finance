import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Route, RouteDocument } from '../schemas/route.schema';
import { Trip, TripDocument, TripStatus } from '../schemas/trip.schema';
import { BusLocation, BusLocationDocument } from '../schemas/bus-location.schema';
import {
  WheelchairAvailability,
  WheelchairAvailabilityDocument,
} from '../schemas/wheelchair-availability.schema';
import { Bus, BusDocument } from '../schemas/bus.schema';

export interface SearchResult {
  route: any;
  upcomingBuses: {
    bus: any;
    trip: any;
    currentLocation?: any;
    wheelchairSeats: number;
    estimatedArrival?: string;
  }[];
}

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Route.name) private routeModel: Model<RouteDocument>,
    @InjectModel(Trip.name) private tripModel: Model<TripDocument>,
    @InjectModel(BusLocation.name)
    private busLocationModel: Model<BusLocationDocument>,
    @InjectModel(WheelchairAvailability.name)
    private wheelchairModel: Model<WheelchairAvailabilityDocument>,
    @InjectModel(Bus.name) private busModel: Model<BusDocument>,
  ) {}

  async searchRoutes(destination: string): Promise<SearchResult[]> {
    // Find routes matching destination
    const routes = await this.routeModel
      .find({
        $or: [
          { routeName: { $regex: destination, $options: 'i' } },
          { routeCode: { $regex: destination, $options: 'i' } },
        ],
        isActive: true,
      })
      .populate('stops.stopId')
      .exec();

    const results: SearchResult[] = [];

    for (const route of routes) {
      // Find next 2 upcoming buses for this route
      const now = new Date();
      const trips = await this.tripModel
        .find({
          routeId: route._id,
          status: { $in: [TripStatus.SCHEDULED, TripStatus.IN_PROGRESS] },
          scheduledDepartureTime: {
            $lte: new Date(now.getTime() + 2 * 60 * 60 * 1000),
          }, // Within next 2 hours
        })
        .populate('busId')
        .sort({ scheduledDepartureTime: 1 })
        .limit(2)
        .exec();

      const upcomingBuses = await Promise.all(
        trips.map(async (trip) => {
          const bus = await this.busModel.findById(trip.busId).exec();

          // Get latest location
          const location = await this.busLocationModel
            .findOne({ busId: trip.busId, tripId: trip._id })
            .sort({ timestamp: -1 })
            .exec();

          // Get wheelchair availability
          const wheelchair = await this.wheelchairModel
            .findOne({ busId: trip.busId, tripId: trip._id })
            .exec();

          return {
            bus: bus,
            trip: trip,
            currentLocation: location
              ? {
                  latitude: location.latitude,
                  longitude: location.longitude,
                  timestamp: location.timestamp,
                }
              : null,
            wheelchairSeats: wheelchair?.availableSeats || 0,
            estimatedArrival: trip.scheduledDepartureTime.toISOString(),
          };
        }),
      );

      results.push({
        route: {
          id: route._id,
          routeCode: route.routeCode,
          routeName: route.routeName,
          stops: route.stops,
        },
        upcomingBuses,
      });
    }

    return results;
  }

  async searchByStop(stopName: string): Promise<SearchResult[]> {
    // Find routes that include this stop
    const routes = await this.routeModel
      .find({ isActive: true })
      .populate('stops.stopId')
      .exec();

    const matchingRoutes = routes.filter((route) =>
      route.stops.some((stop: any) =>
        stop.stopId?.stopName?.toLowerCase().includes(stopName.toLowerCase()),
      ),
    );

    const results: SearchResult[] = [];

    for (const route of matchingRoutes) {
      // Find next 2 upcoming buses for this route
      const now = new Date();
      const trips = await this.tripModel
        .find({
          routeId: route._id,
          status: { $in: [TripStatus.SCHEDULED, TripStatus.IN_PROGRESS] },
          scheduledDepartureTime: {
            $lte: new Date(now.getTime() + 2 * 60 * 60 * 1000),
          },
        })
        .populate('busId')
        .sort({ scheduledDepartureTime: 1 })
        .limit(2)
        .exec();

      const upcomingBuses = await Promise.all(
        trips.map(async (trip) => {
          const bus = await this.busModel.findById(trip.busId).exec();
          const location = await this.busLocationModel
            .findOne({ busId: trip.busId, tripId: trip._id })
            .sort({ timestamp: -1 })
            .exec();

          const wheelchair = await this.wheelchairModel
            .findOne({ busId: trip.busId, tripId: trip._id })
            .exec();

          return {
            bus: bus,
            trip: trip,
            currentLocation: location
              ? {
                  latitude: location.latitude,
                  longitude: location.longitude,
                  timestamp: location.timestamp,
                }
              : null,
            wheelchairSeats: wheelchair?.availableSeats || 0,
            estimatedArrival: trip.scheduledDepartureTime.toISOString(),
          };
        }),
      );

      results.push({
        route: {
          id: route._id,
          routeCode: route.routeCode,
          routeName: route.routeName,
          stops: route.stops,
        },
        upcomingBuses,
      });
    }

    return results;
  }
}

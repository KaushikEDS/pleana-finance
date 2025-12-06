import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { Route, RouteSchema } from '../schemas/route.schema';
import { Trip, TripSchema } from '../schemas/trip.schema';
import { BusLocation, BusLocationSchema } from '../schemas/bus-location.schema';
import {
  WheelchairAvailability,
  WheelchairAvailabilitySchema,
} from '../schemas/wheelchair-availability.schema';
import { Bus, BusSchema } from '../schemas/bus.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Route.name, schema: RouteSchema },
      { name: Trip.name, schema: TripSchema },
      { name: BusLocation.name, schema: BusLocationSchema },
      { name: WheelchairAvailability.name, schema: WheelchairAvailabilitySchema },
      { name: Bus.name, schema: BusSchema },
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}

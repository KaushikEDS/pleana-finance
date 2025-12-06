import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';
import { TrackingGateway } from './tracking.gateway';
import { BusLocation, BusLocationSchema } from '../schemas/bus-location.schema';
import { Trip, TripSchema } from '../schemas/trip.schema';
import { Route, RouteSchema } from '../schemas/route.schema';
import { Bus, BusSchema } from '../schemas/bus.schema';
import { Stop, StopSchema } from '../schemas/stop.schema';
import {
  WheelchairAvailability,
  WheelchairAvailabilitySchema,
} from '../schemas/wheelchair-availability.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BusLocation.name, schema: BusLocationSchema },
      { name: Trip.name, schema: TripSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Bus.name, schema: BusSchema },
      { name: Stop.name, schema: StopSchema },
      { name: WheelchairAvailability.name, schema: WheelchairAvailabilitySchema },
    ]),
    ClientsModule.registerAsync([
      {
        name: 'NATS_CLIENT',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.NATS,
          options: {
            servers: [configService.get<string>('NATS_URL') || 'nats://localhost:4222'],
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [TrackingController, TrackingGateway],
  providers: [TrackingService, TrackingGateway],
  exports: [TrackingService],
})
export class TrackingModule {}

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { WheelchairController } from './wheelchair.controller';
import { WheelchairService } from './wheelchair.service';
import {
  WheelchairAvailability,
  WheelchairAvailabilitySchema,
} from '../schemas/wheelchair-availability.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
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
  controllers: [WheelchairController],
  providers: [WheelchairService],
  exports: [WheelchairService],
})
export class WheelchairModule {}

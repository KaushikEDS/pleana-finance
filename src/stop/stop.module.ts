import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StopController } from './stop.controller';
import { StopService } from './stop.service';
import { Stop, StopSchema } from '../schemas/stop.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Stop.name, schema: StopSchema }])],
  controllers: [StopController],
  providers: [StopService],
  exports: [StopService],
})
export class StopModule {}

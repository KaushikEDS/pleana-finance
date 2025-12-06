import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type TripDocument = Trip & Document;

export enum TripStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TripDirection {
  FORWARD = 'FORWARD',
  BACKWARD = 'BACKWARD',
}

class EstimatedArrival {
  @Prop({ type: Types.ObjectId, ref: 'Stop', required: true })
  stopId: Types.ObjectId;

  @Prop({ required: true })
  estimatedTime: Date;
}

@Schema({ timestamps: true })
export class Trip {
  @ApiProperty({ description: 'Bus ID for this trip' })
  @Prop({ type: Types.ObjectId, ref: 'Bus', required: true })
  busId: Types.ObjectId;

  @ApiProperty({ description: 'Route ID for this trip' })
  @Prop({ type: Types.ObjectId, ref: 'Route', required: true })
  routeId: Types.ObjectId;

  @ApiProperty({ example: '2024-12-06T10:00:00Z', description: 'Scheduled departure time' })
  @Prop({ required: true })
  scheduledDepartureTime: Date;

  @ApiProperty({ description: 'Estimated arrival times at each stop' })
  @Prop({ type: [EstimatedArrival] })
  estimatedArrivalTimes: EstimatedArrival[];

  @ApiProperty({ enum: TripStatus, description: 'Current trip status' })
  @Prop({ type: String, enum: TripStatus, default: TripStatus.SCHEDULED })
  status: TripStatus;

  @ApiProperty({ enum: TripDirection, description: 'Trip direction' })
  @Prop({ type: String, enum: TripDirection, required: true })
  direction: TripDirection;

  @ApiProperty({ example: '2024-12-06T10:05:00Z', description: 'Actual departure time' })
  @Prop()
  actualDepartureTime?: Date;

  @ApiProperty({ example: '2024-12-06T12:00:00Z', description: 'Actual arrival time' })
  @Prop()
  actualArrivalTime?: Date;
}

export const TripSchema = SchemaFactory.createForClass(Trip);

// Create indexes
TripSchema.index({ busId: 1, scheduledDepartureTime: -1 });
TripSchema.index({ routeId: 1, status: 1 });
TripSchema.index({ status: 1, scheduledDepartureTime: 1 });


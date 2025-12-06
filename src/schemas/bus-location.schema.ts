import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type BusLocationDocument = BusLocation & Document;

@Schema({ timestamps: true })
export class BusLocation {
  @ApiProperty({ description: 'Bus ID' })
  @Prop({ type: Types.ObjectId, ref: 'Bus', required: true })
  busId: Types.ObjectId;

  @ApiProperty({ description: 'Trip ID' })
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true })
  tripId: Types.ObjectId;

  @ApiProperty({ description: 'Current stop ID' })
  @Prop({ type: Types.ObjectId, ref: 'Stop' })
  currentStopId?: Types.ObjectId;

  @ApiProperty({ description: 'Next stop ID' })
  @Prop({ type: Types.ObjectId, ref: 'Stop' })
  nextStopId?: Types.ObjectId;

  @ApiProperty({ example: 12.9716, description: 'Current latitude' })
  @Prop({ required: true })
  latitude: number;

  @ApiProperty({ example: 77.5946, description: 'Current longitude' })
  @Prop({ required: true })
  longitude: number;

  @ApiProperty({ example: '2024-12-06T10:30:00Z', description: 'Timestamp of location' })
  @Prop({ default: Date.now })
  timestamp: Date;
}

export const BusLocationSchema = SchemaFactory.createForClass(BusLocation);

// Create indexes for efficient queries
BusLocationSchema.index({ busId: 1, timestamp: -1 });
BusLocationSchema.index({ tripId: 1, timestamp: -1 });
BusLocationSchema.index({ timestamp: -1 });


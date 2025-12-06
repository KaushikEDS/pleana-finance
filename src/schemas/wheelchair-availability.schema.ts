import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type WheelchairAvailabilityDocument = WheelchairAvailability & Document;

@Schema({ timestamps: true })
export class WheelchairAvailability {
  @ApiProperty({ description: 'Bus ID' })
  @Prop({ type: Types.ObjectId, ref: 'Bus', required: true })
  busId: Types.ObjectId;

  @ApiProperty({ description: 'Trip ID' })
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true })
  tripId: Types.ObjectId;

  @ApiProperty({ example: 2, description: 'Available wheelchair seats (0-2)' })
  @Prop({ required: true, min: 0, max: 2 })
  availableSeats: number;

  @ApiProperty({ example: '2024-12-06T10:30:00Z', description: 'Last update time' })
  @Prop({ default: Date.now })
  updatedAt: Date;

  @ApiProperty({ example: 'driver123', description: 'Updated by (driver ID)' })
  @Prop({ required: true })
  updatedBy: string;
}

export const WheelchairAvailabilitySchema = SchemaFactory.createForClass(
  WheelchairAvailability,
);

// Create indexes
WheelchairAvailabilitySchema.index({ busId: 1, tripId: 1 });
WheelchairAvailabilitySchema.index({ tripId: 1 });


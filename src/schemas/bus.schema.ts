import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type BusDocument = Bus & Document;

class Location {
  @Prop({ type: Number })
  latitude: number;

  @Prop({ type: Number })
  longitude: number;
}

@Schema({ timestamps: true })
export class Bus {
  @ApiProperty({ example: 'KA-01-AB-1234', description: 'Bus registration number' })
  @Prop({ required: true, unique: true })
  busNumber: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Operator ID' })
  @Prop({ type: Types.ObjectId, required: true })
  operatorId: Types.ObjectId;

  @ApiProperty({ example: 50, description: 'Total seating capacity' })
  @Prop({ required: true, min: 1 })
  capacity: number;

  @ApiProperty({ example: 2, description: 'Wheelchair capacity (max 2)' })
  @Prop({ required: true, min: 0, max: 2, default: 0 })
  wheelchairCapacity: number;

  @ApiProperty({ example: true, description: 'Is bus active' })
  @Prop({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Current location of the bus' })
  @Prop({ type: Location })
  currentLocation?: Location;
}

export const BusSchema = SchemaFactory.createForClass(Bus);

// Create indexes
BusSchema.index({ busNumber: 1 });
BusSchema.index({ operatorId: 1 });
BusSchema.index({ isActive: 1 });


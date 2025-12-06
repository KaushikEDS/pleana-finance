import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type StopDocument = Stop & Document;

@Schema({ timestamps: true })
export class Stop {
  @ApiProperty({ example: 'Central Station', description: 'Name of the stop' })
  @Prop({ required: true })
  stopName: string;

  @ApiProperty({ example: 12.9716, description: 'Latitude coordinate' })
  @Prop({ required: true })
  latitude: number;

  @ApiProperty({ example: 77.5946, description: 'Longitude coordinate' })
  @Prop({ required: true })
  longitude: number;

  @ApiProperty({ example: 'MG Road, Bengaluru', description: 'Address of the stop' })
  @Prop({ required: true })
  address: string;
}

export const StopSchema = SchemaFactory.createForClass(Stop);

// Create 2dsphere index for geospatial queries
StopSchema.index({ latitude: 1, longitude: 1 });


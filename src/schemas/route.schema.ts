import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type RouteDocument = Route & Document;

class RouteStop {
  @Prop({ type: Types.ObjectId, ref: 'Stop', required: true })
  stopId: Types.ObjectId;

  @Prop({ required: true })
  sequence: number;

  @Prop({ default: 0 })
  distanceFromPrevious: number; // in kilometers
}

@Schema({ timestamps: true })
export class Route {
  @ApiProperty({ example: 'R1', description: 'Route code' })
  @Prop({ required: true, unique: true })
  routeCode: string;

  @ApiProperty({ example: 'Central Station to Airport', description: 'Route name' })
  @Prop({ required: true })
  routeName: string;

  @ApiProperty({ description: 'Array of stops with sequence order' })
  @Prop({ type: [RouteStop], required: true })
  stops: RouteStop[];

  @ApiProperty({ example: true, description: 'Is route active' })
  @Prop({ default: true })
  isActive: boolean;
}

export const RouteSchema = SchemaFactory.createForClass(Route);

// Create indexes
RouteSchema.index({ routeCode: 1 });
RouteSchema.index({ isActive: 1 });


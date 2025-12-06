import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsDateString,
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TripStatus, TripDirection } from '../schemas/trip.schema';

export class EstimatedArrivalDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Stop ID' })
  @IsMongoId()
  stopId: string;

  @ApiProperty({ example: '2024-12-06T10:30:00Z', description: 'Estimated arrival time' })
  @IsDateString()
  estimatedTime: string;
}

export class CreateTripDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Bus ID' })
  @IsMongoId()
  busId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Route ID' })
  @IsMongoId()
  routeId: string;

  @ApiProperty({
    example: '2024-12-06T10:00:00Z',
    description: 'Scheduled departure time',
  })
  @IsDateString()
  scheduledDepartureTime: string;

  @ApiProperty({
    type: [EstimatedArrivalDto],
    description: 'Estimated arrival times at stops',
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EstimatedArrivalDto)
  @IsOptional()
  estimatedArrivalTimes?: EstimatedArrivalDto[];

  @ApiProperty({
    enum: TripStatus,
    example: TripStatus.SCHEDULED,
    description: 'Trip status',
    default: TripStatus.SCHEDULED,
  })
  @IsEnum(TripStatus)
  @IsOptional()
  status?: TripStatus;

  @ApiProperty({
    enum: TripDirection,
    example: TripDirection.FORWARD,
    description: 'Trip direction',
  })
  @IsEnum(TripDirection)
  direction: TripDirection;
}


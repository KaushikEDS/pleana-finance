import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, IsOptional } from 'class-validator';

export class UpdateLocationDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Bus ID' })
  @IsMongoId()
  busId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Trip ID' })
  @IsMongoId()
  tripId: string;

  @ApiProperty({ example: 12.9716, description: 'Current latitude' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 77.5946, description: 'Current longitude' })
  @IsNumber()
  longitude: number;

  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
    description: 'Current stop ID',
    required: false,
  })
  @IsMongoId()
  @IsOptional()
  currentStopId?: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439014',
    description: 'Next stop ID',
    required: false,
  })
  @IsMongoId()
  @IsOptional()
  nextStopId?: string;
}


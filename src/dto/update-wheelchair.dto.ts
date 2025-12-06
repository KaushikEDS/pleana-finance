import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, IsString, Min, Max } from 'class-validator';

export class UpdateWheelchairDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Bus ID' })
  @IsMongoId()
  busId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012', description: 'Trip ID' })
  @IsMongoId()
  tripId: string;

  @ApiProperty({ example: 2, description: 'Available wheelchair seats (0-2)' })
  @IsNumber()
  @Min(0)
  @Max(2)
  availableSeats: number;

  @ApiProperty({ example: 'driver123', description: 'Driver ID updating the availability' })
  @IsString()
  updatedBy: string;
}


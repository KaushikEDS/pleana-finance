import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsBoolean,
  Min,
  Max,
  IsOptional,
  IsMongoId,
} from 'class-validator';

export class CreateBusDto {
  @ApiProperty({ example: 'KA-01-AB-1234', description: 'Bus registration number' })
  @IsString()
  busNumber: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Operator ID' })
  @IsMongoId()
  operatorId: string;

  @ApiProperty({ example: 50, description: 'Total seating capacity' })
  @IsNumber()
  @Min(1)
  capacity: number;

  @ApiProperty({
    example: 2,
    description: 'Wheelchair capacity (max 2)',
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @Max(2)
  wheelchairCapacity: number;

  @ApiProperty({ example: true, description: 'Is bus active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}


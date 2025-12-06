import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber } from 'class-validator';

export class CreateStopDto {
  @ApiProperty({ example: 'Central Station', description: 'Name of the stop' })
  @IsString()
  stopName: string;

  @ApiProperty({ example: 12.9716, description: 'Latitude coordinate' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 77.5946, description: 'Longitude coordinate' })
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: 'MG Road, Bengaluru', description: 'Address of the stop' })
  @IsString()
  address: string;
}


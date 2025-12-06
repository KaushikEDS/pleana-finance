import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsArray,
  ValidateNested,
  IsNumber,
  IsMongoId,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RouteStopDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Stop ID' })
  @IsMongoId()
  stopId: string;

  @ApiProperty({ example: 1, description: 'Sequence order of the stop' })
  @IsNumber()
  sequence: number;

  @ApiProperty({
    example: 2.5,
    description: 'Distance from previous stop in km',
    default: 0,
  })
  @IsNumber()
  @IsOptional()
  distanceFromPrevious?: number;
}

export class CreateRouteDto {
  @ApiProperty({ example: 'R1', description: 'Route code' })
  @IsString()
  routeCode: string;

  @ApiProperty({ example: 'Central Station to Airport', description: 'Route name' })
  @IsString()
  routeName: string;

  @ApiProperty({ type: [RouteStopDto], description: 'Array of stops with sequence order' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RouteStopDto)
  stops: RouteStopDto[];

  @ApiProperty({ example: true, description: 'Is route active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}


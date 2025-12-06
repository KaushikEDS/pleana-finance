import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { TripService } from './trip.service';
import { CreateTripDto } from '../dto/create-trip.dto';
import { UpdateTripDto } from '../dto/update-trip.dto';
import { TripStatus } from '../schemas/trip.schema';

@ApiTags('trips')
@Controller('trips')
export class TripController {
  constructor(private readonly tripService: TripService) {}

  @Post()
  @ApiOperation({ summary: 'Schedule a new trip' })
  @ApiResponse({ status: 201, description: 'Trip successfully scheduled' })
  create(@Body() createTripDto: CreateTripDto) {
    return this.tripService.create(createTripDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all trips' })
  @ApiQuery({ name: 'routeId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: TripStatus })
  @ApiResponse({ status: 200, description: 'List of trips' })
  findAll(
    @Query('routeId') routeId?: string,
    @Query('status') status?: TripStatus,
  ) {
    return this.tripService.findAll(routeId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get trip by ID' })
  @ApiResponse({ status: 200, description: 'Trip details' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  findOne(@Param('id') id: string) {
    return this.tripService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update trip details' })
  @ApiResponse({ status: 200, description: 'Trip successfully updated' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  update(@Param('id') id: string, @Body() updateTripDto: UpdateTripDto) {
    return this.tripService.update(id, updateTripDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a trip' })
  @ApiResponse({ status: 200, description: 'Trip successfully cancelled' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  remove(@Param('id') id: string) {
    return this.tripService.remove(id);
  }
}

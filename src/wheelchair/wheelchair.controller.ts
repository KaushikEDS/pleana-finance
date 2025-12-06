import { Controller, Get, Put, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WheelchairService } from './wheelchair.service';
import { UpdateWheelchairDto } from '../dto/update-wheelchair.dto';

@ApiTags('wheelchair')
@Controller('wheelchair')
export class WheelchairController {
  constructor(private readonly wheelchairService: WheelchairService) {}

  @Put()
  @ApiOperation({
    summary: 'Update wheelchair availability (Driver use)',
    description: 'Bus driver updates the available wheelchair seats for their bus',
  })
  @ApiResponse({
    status: 200,
    description: 'Wheelchair availability successfully updated',
  })
  update(@Body() updateWheelchairDto: UpdateWheelchairDto) {
    return this.wheelchairService.update(updateWheelchairDto);
  }

  @Get('bus/:busId')
  @ApiOperation({ summary: 'Get wheelchair availability by bus ID' })
  @ApiResponse({ status: 200, description: 'Wheelchair availability details' })
  @ApiResponse({ status: 404, description: 'Wheelchair availability not found' })
  findByBusId(@Param('busId') busId: string) {
    return this.wheelchairService.findByBusId(busId);
  }

  @Get('trip/:tripId')
  @ApiOperation({ summary: 'Get wheelchair availability by trip ID' })
  @ApiResponse({ status: 200, description: 'Wheelchair availability details' })
  @ApiResponse({ status: 404, description: 'Wheelchair availability not found' })
  findByTripId(@Param('tripId') tripId: string) {
    return this.wheelchairService.findByTripId(tripId);
  }
}

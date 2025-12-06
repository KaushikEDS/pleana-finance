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
import { BusService } from './bus.service';
import { CreateBusDto } from '../dto/create-bus.dto';
import { UpdateBusDto } from '../dto/update-bus.dto';

@ApiTags('buses')
@Controller('buses')
export class BusController {
  constructor(private readonly busService: BusService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new bus' })
  @ApiResponse({ status: 201, description: 'Bus successfully registered' })
  @ApiResponse({ status: 409, description: 'Bus number already exists' })
  create(@Body() createBusDto: CreateBusDto) {
    return this.busService.create(createBusDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all buses' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'List of all buses' })
  findAll(@Query('isActive') isActive?: string) {
    const active = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
    return this.busService.findAll(active);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get bus by ID' })
  @ApiResponse({ status: 200, description: 'Bus details' })
  @ApiResponse({ status: 404, description: 'Bus not found' })
  findOne(@Param('id') id: string) {
    return this.busService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update bus details' })
  @ApiResponse({ status: 200, description: 'Bus successfully updated' })
  @ApiResponse({ status: 404, description: 'Bus not found' })
  update(@Param('id') id: string, @Body() updateBusDto: UpdateBusDto) {
    return this.busService.update(id, updateBusDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a bus' })
  @ApiResponse({ status: 200, description: 'Bus successfully deleted' })
  @ApiResponse({ status: 404, description: 'Bus not found' })
  remove(@Param('id') id: string) {
    return this.busService.remove(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StopService } from './stop.service';
import { CreateStopDto } from '../dto/create-stop.dto';
import { UpdateStopDto } from '../dto/update-stop.dto';

@ApiTags('stops')
@Controller('stops')
export class StopController {
  constructor(private readonly stopService: StopService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new stop' })
  @ApiResponse({ status: 201, description: 'Stop successfully created' })
  create(@Body() createStopDto: CreateStopDto) {
    return this.stopService.create(createStopDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all stops' })
  @ApiResponse({ status: 200, description: 'List of all stops' })
  findAll() {
    return this.stopService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get stop by ID' })
  @ApiResponse({ status: 200, description: 'Stop details' })
  @ApiResponse({ status: 404, description: 'Stop not found' })
  findOne(@Param('id') id: string) {
    return this.stopService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update stop details' })
  @ApiResponse({ status: 200, description: 'Stop successfully updated' })
  @ApiResponse({ status: 404, description: 'Stop not found' })
  update(@Param('id') id: string, @Body() updateStopDto: UpdateStopDto) {
    return this.stopService.update(id, updateStopDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a stop' })
  @ApiResponse({ status: 200, description: 'Stop successfully deleted' })
  @ApiResponse({ status: 404, description: 'Stop not found' })
  remove(@Param('id') id: string) {
    return this.stopService.remove(id);
  }
}

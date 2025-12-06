import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({
    summary: 'Search routes by destination',
    description:
      'Search for routes by destination name or route code. Returns routes with next 2 upcoming buses including wheelchair availability.',
  })
  @ApiQuery({
    name: 'destination',
    required: false,
    type: String,
    description: 'Destination name or route code to search for',
  })
  @ApiQuery({
    name: 'stop',
    required: false,
    type: String,
    description: 'Stop name to search for',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results with routes and upcoming buses',
  })
  search(
    @Query('destination') destination?: string,
    @Query('stop') stop?: string,
  ) {
    if (stop) {
      return this.searchService.searchByStop(stop);
    }
    if (destination) {
      return this.searchService.searchRoutes(destination);
    }
    return { message: 'Please provide destination or stop parameter' };
  }
}

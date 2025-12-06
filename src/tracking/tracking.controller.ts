import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { Observable, map, interval } from 'rxjs';
import { TrackingService } from './tracking.service';
import { UpdateLocationDto } from '../dto/update-location.dto';

@ApiTags('tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('update')
  @ApiOperation({
    summary: 'Update bus location (Driver/Internal use)',
    description: 'Bus driver or system updates the current location of the bus',
  })
  @ApiResponse({ status: 201, description: 'Location successfully updated' })
  updateLocation(@Body() updateLocationDto: UpdateLocationDto) {
    return this.trackingService.updateLocation(updateLocationDto);
  }

  @Get('location/:busId')
  @ApiOperation({ summary: 'Get latest location of a bus' })
  @ApiResponse({ status: 200, description: 'Latest bus location' })
  getLatestLocation(@Param('busId') busId: string) {
    return this.trackingService.getLatestLocation(busId);
  }

  @Get('history/:busId')
  @ApiOperation({ summary: 'Get location history of a bus' })
  @ApiQuery({ name: 'tripId', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Location history' })
  getLocationHistory(
    @Param('busId') busId: string,
    @Query('tripId') tripId?: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.trackingService.getLocationHistory(busId, tripId, limitNum);
  }

  @Sse('stream')
  @ApiOperation({
    summary: 'Real-time tracking stream (SSE)',
    description:
      'Server-Sent Events endpoint for real-time bus tracking updates. Subscribe with stopId parameter.',
  })
  @ApiQuery({ name: 'stopId', required: true, type: String })
  @ApiResponse({ status: 200, description: 'SSE stream of bus tracking data' })
  streamTracking(@Query('stopId') stopId: string): Observable<MessageEvent> {
    const connection = this.trackingService.createConnection(stopId);

    // Also send heartbeat every 30 seconds to keep connection alive
    const heartbeat$ = interval(30000).pipe(
      map(() => ({
        data: { type: 'heartbeat', timestamp: new Date() },
      })),
    );

    // Merge bus tracking data with heartbeat
    return new Observable<MessageEvent>((observer) => {
      // Send initial connection message
      observer.next({
        data: {
          type: 'connected',
          stopId,
          message: 'Connected to real-time tracking',
        },
      });

      // Subscribe to tracking updates
      const trackingSub = connection.subscribe({
        next: (data) => {
          observer.next({ data });
        },
        error: (err) => observer.error(err),
        complete: () => observer.complete(),
      });

      // Subscribe to heartbeat
      const heartbeatSub = heartbeat$.subscribe({
        next: (data) => observer.next(data),
      });

      // Cleanup on disconnect
      return () => {
        trackingSub.unsubscribe();
        heartbeatSub.unsubscribe();
        this.trackingService.removeConnection(stopId);
      };
    });
  }
}

# Bus Tracking System

Real-time bus tracking system built with NestJS, MongoDB, and NATS.

## Features

- Bus registration (CRUD)
- Route and stop management
- Trip scheduling
- Real-time location tracking via SSE
- Wheelchair service (max 2 seats per bus)
- Route search

## Tech Stack

- NestJS + TypeScript
- MongoDB
- NATS message broker
- Server-Sent Events (SSE)

## Setup

### Prerequisites
- Node.js 18+
- MongoDB
- NATS Server

### Installation

```bash
npm install
```

### Environment Variables

Create `.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/bus-tracking
NATS_URL=nats://localhost:4222
```

### Start Services

Using Docker:
```bash
docker-compose up -d
```

Or manually:
```bash
# Start MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Start NATS
docker run -d -p 4222:4222 --name nats nats:latest

# Start app
npm run start:dev
```

Access:
- API: http://localhost:3000
- Swagger: http://localhost:3000/api

## API Endpoints

### Buses
- POST /buses - Register bus
- GET /buses - List buses
- GET /buses/:id - Get bus
- PATCH /buses/:id - Update bus
- DELETE /buses/:id - Delete bus

### Routes & Stops
- POST /routes - Create route
- GET /routes - List routes
- POST /stops - Create stop
- GET /stops - List stops

### Trips
- POST /trips - Schedule trip
- GET /trips - List trips
- PATCH /trips/:id - Update trip

### Tracking
- POST /tracking/update - Update location (driver)
- GET /tracking/stream?stopId={id} - SSE stream
- GET /tracking/location/:busId - Latest location

### Wheelchair
- PUT /wheelchair - Update availability
- GET /wheelchair/bus/:busId - Get availability

### Search
- GET /search?destination={name} - Search routes

## Usage Example

```bash
# Create stop
curl -X POST http://localhost:3000/stops \
  -H "Content-Type: application/json" \
  -d '{"stopName": "Central", "latitude": 12.9716, "longitude": 77.5946, "address": "MG Road"}'

# Register bus
curl -X POST http://localhost:3000/buses \
  -H "Content-Type: application/json" \
  -d '{"busNumber": "KA-01-1234", "operatorId": "507f1f77bcf86cd799439011", "capacity": 50, "wheelchairCapacity": 2}'

# Update location
curl -X POST http://localhost:3000/tracking/update \
  -H "Content-Type: application/json" \
  -d '{"busId": "...", "tripId": "...", "latitude": 12.9716, "longitude": 77.5946}'
```

## Real-time Updates (SSE)

```javascript
const eventSource = new EventSource('http://localhost:3000/tracking/stream?stopId=YOUR_STOP_ID');

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Bus:', data.busNumber, 'ETA:', data.durationToArrival);
};
```

## Architecture

- Driver updates location → Saved to MongoDB → Published to NATS
- Gateway subscribes to NATS → Calculates ETA → Broadcasts via SSE
- Clients receive real-time updates

## Notes

- SSE chosen over WebSockets for simplicity (one-way updates)
- NATS for event-driven architecture
- MongoDB for flexible schema and geospatial queries
- Can scale horizontally with Redis Pub/Sub for SSE

## Testing

```bash
npm run test
npm run test:e2e
```

## License

MIT

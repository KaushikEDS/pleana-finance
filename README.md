# How to run

- All of the process is simplified to run in docker container. Just open Docker daemon and just npm run docker.
- It was a fun exercise, I don't get to work with Mongodb and Swagger much so ites refreshing to get a chance of working with those. Just like old college days.
- I choose SSE for simplicity of code, Websocket was another option.
- One thing I got to know later that I could have used Geospatial feature of MongoDb. It could have made the application better.
- Below I will generate instructions using ChatGpt for detailed documentation.

# Bus Tracking System

Real-time bus tracking API built with NestJS, MongoDB, and NATS.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

## Quick Start

### Using Docker (Recommended)

1. Start all services:

```bash
npm run docker
```

This will start:

- MongoDB on port `27017`
- NATS on port `4222`
- API server on port `3000`

2. Access the API:

- **API**: http://localhost:3000
- **Swagger UI**: http://localhost:3000/api

3. Stop services:

```bash
docker-compose down
```

### Local Development

1. Install dependencies:

```bash
npm install
```

2. Start MongoDB and NATS (using Docker):

```bash
docker-compose up -d mongodb nats
```

3. Create `.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/bus-tracking
NATS_URL=nats://localhost:4222
NODE_ENV=development
```

4. Run the application:

```bash
npm run start:dev
```

## API Documentation

Swagger UI is available at: http://localhost:3000/api

## Main Endpoints

- `POST /buses` - Register a bus
- `POST /stops` - Create a stop
- `POST /routes` - Create a route
- `POST /trips` - Schedule a trip
- `POST /tracking/update` - Update bus location
- `GET /tracking/stream?stopId={id}` - Real-time SSE stream
- `GET /search?destination={name}` - Search routes
- `PUT /wheelchair` - Update wheelchair availability

## Project Structure

```
src/
├── bus/          # Bus management
├── stop/         # Stop management
├── route/        # Route management
├── trip/         # Trip scheduling
├── tracking/     # Real-time tracking
├── wheelchair/   # Wheelchair service
├── search/       # Route search
└── schemas/      # MongoDB schemas
```

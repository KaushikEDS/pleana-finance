import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors();

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Real-time Bus Tracking API')
    .setDescription(
      'API for real-time bus tracking system with wheelchair service support',
    )
    .setVersion('1.0')
    .addTag('buses', 'Bus Management')
    .addTag('routes', 'Route Management')
    .addTag('stops', 'Stop Management')
    .addTag('trips', 'Trip Scheduling')
    .addTag('tracking', 'Real-time Tracking')
    .addTag('wheelchair', 'Wheelchair Service')
    .addTag('search', 'Route Search')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api`);
}
bootstrap();

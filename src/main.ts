import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { corsOrigins } from './common/cors-origins.js';
import type { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const REQUIRED_ENV = [                                                
    'DATABASE_URL',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
  ];
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 0));
  const isProd = process.env.NODE_ENV === 'production';
  app.use(
    helmet({
      hsts: isProd,
      contentSecurityPolicy: {
        directives: { upgradeInsecureRequests: isProd ? [] : null },
      },
    }),//middle ware for security headers
  );
  app.enableCors({ origin: corsOrigins() }); //middle ware for CORS

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );//Pipe for validation of incoming requests
  app.useGlobalFilters(new AllExceptionsFilter());//exception filter for handling errors globally
  const config = new DocumentBuilder()
    .setTitle('Clinic Booking API')
    .setDescription('Patients, doctors and appointments')
    .setVersion('1.0')
    .addBearerAuth()
    .build(); //building swagger documentation configuration
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document); //setting up swagger documentation at /docs endpoint

  await app.listen(process.env.PORT ?? 3000);//listen on the specified port or default to 3000
}
await bootstrap();

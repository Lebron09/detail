import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import { Logger } from 'nestjs-pino';

import { PrismaClientExceptionFilter } from './common/filters/prisma-client-exception.filter';
import { AppModule } from './app.module';

async function bootstrap() {

  const app = await NestFactory.create(AppModule, { bufferLogs: true, bodyParser: false });
  const configService = app.get(ConfigService);

  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  const logger = app.get(Logger);
  app.useLogger(logger);

  const rawOrigins = configService.get<string>('ALLOWED_ORIGINS') ?? '';
  const defaultOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://technohaos.by',
    'https://admin.technohaos.by',
    'https://now.technohaos.by',
  ];
  const allowedOrigins = rawOrigins
    ? [...new Set([...rawOrigins.split(',').map((o) => o.trim()), ...defaultOrigins])]
    : defaultOrigins;

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false, // bracket-notation params like specs[Тип АКБ] are valid dynamic query params
    }),
  );

  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new PrismaClientExceptionFilter(httpAdapter));

  const config = new DocumentBuilder()
    .setTitle('Technohaos API')
    .setDescription('The Technohaos API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
  logger.log('📚 Swagger docs available at /docs');

  app.enableShutdownHooks();

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);
  logger.log(`🚀 Application running on port ${port}`);
  logger.log(`❤️  Health check available at /api/health`);
}

void bootstrap();

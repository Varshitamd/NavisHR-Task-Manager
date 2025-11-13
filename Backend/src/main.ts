import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Allow frontend to access backend (support both 5173 and 5174)
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
  });

  // ✅ All APIs start with /api
  app.setGlobalPrefix('api');

  /* ---------------------------------------------------------
     ✅ Static File Serving
     This allows accessing attachments like:
     http://localhost:3001/uploads/tasks/<filename>
  --------------------------------------------------------- */
  app.use(
    '/uploads',
    express.static(join(process.cwd(), 'uploads'))
  );

  /* ---------------------------------------------------------
     ✅ Swagger / API Docs
  --------------------------------------------------------- */
  const config = new DocumentBuilder()
    .setTitle('Task Manager API')
    .setDescription('NestJS + PostgreSQL + JWT Task Management System')
    .setVersion('1.0')
    .addBearerAuth(
  {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    in: 'header',
  },
  'JWT-auth'   // ✅ MUST MATCH controller
)

    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  /* ---------------------------------------------------------
     ✅ Start Server
  --------------------------------------------------------- */
  await app.listen(3001);
  console.log('✅ Server running at http://localhost:3001/api');
  console.log('✅ Attachments available at http://localhost:3001/uploads');
}

bootstrap();

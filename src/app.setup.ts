import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DEMO_ASSETS_DIR, DEMO_ASSETS_PATH } from './demo-assets/demo-assets';

export const DEFAULT_PORT = 3001;
export const FRONTEND_ORIGIN = 'http://localhost:3000';
export const DOCS_PATH = 'docs';

// HTTP settings shared by main.ts and the e2e tests.
export function setupApp(app: INestApplication): void {
  app.enableCors({
    origin: FRONTEND_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Read-only files of the demonstration data (GET and HEAD); no listing.
  (app as NestExpressApplication).useStaticAssets(DEMO_ASSETS_DIR, {
    prefix: `${DEMO_ASSETS_PATH}/`,
    index: false,
    redirect: false,
    maxAge: '1d',
  });

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('PT 2026.2 - Grupo 05 - API')
      .setDescription(
        'Registration, login, password recovery and change, and own-profile operations. Private routes need "Authorization: Bearer <accessToken>" from POST /auth/login. A reset code is delivered only in development (server console); no e-mail channel exists yet.',
      )
      .setVersion('0.1.0')
      .addBearerAuth()
      .build(),
  );
  // UI at /docs, OpenAPI JSON at /docs-json.
  SwaggerModule.setup(DOCS_PATH, app, document);
}

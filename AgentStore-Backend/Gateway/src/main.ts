import { NestFactory } from '@nestjs/core';
import { ConsoleLogger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as session from 'express-session';
import { createClient } from 'redis';
import { RedisStore } from 'connect-redis';
// `graphql-upload` exports CommonJS function; require avoids default-import interop issues in Docker runtime.
const graphqlUploadExpress = require('graphql-upload/graphqlUploadExpress.js');
import { AppModule } from './app.module';

/** Redact credentials from AMQP/Redis/DB URLs before they reach the console. */
class SanitizedLogger extends ConsoleLogger {
  private sanitize(msg: unknown): unknown {
    if (typeof msg === 'string') {
      return msg
        .replace(/amqp:\/\/[^:]+:[^@]+@/g, 'amqp://***@')
        .replace(/redis:\/\/[^:]+:[^@]+@/g, 'redis://***@')
        .replace(/postgresql?:\/\/[^:]+:[^@]+@/g, 'postgres://***@');
    }
    if (typeof msg === 'object' && msg !== null) {
      const s = JSON.stringify(msg);
      const redacted = s
        .replace(/amqp:\/\/[^:]+:[^@"]+@/g, 'amqp://***@')
        .replace(/redis:\/\/[^:]+:[^@"]+@/g, 'redis://***@')
        .replace(/postgresql?:\/\/[^:]+:[^@"]+@/g, 'postgres://***@');
      try { return JSON.parse(redacted); } catch { return redacted; }
    }
    return msg;
  }

  log(message: unknown, ...rest: unknown[])   { super.log(this.sanitize(message), ...rest); }
  warn(message: unknown, ...rest: unknown[])  { super.warn(this.sanitize(message), ...rest); }
  error(message: unknown, ...rest: unknown[]) { super.error(this.sanitize(message), ...rest); }
  debug(message: unknown, ...rest: unknown[]) { super.debug(this.sanitize(message), ...rest); }
  verbose(message: unknown, ...rest: unknown[]) { super.verbose(this.sanitize(message), ...rest); }
}

function normalizeFrontendOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

function isLocalDevFrontendOrigin(origin: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new SanitizedLogger(),
  });
  const configService = app.get(ConfigService);

  const isProd = process.env.NODE_ENV === 'production';
  const frontendOrigin = normalizeFrontendOrigin(
    process.env.FRONTEND_ORIGIN,
  );

  const sessionCrossSite =
    process.env.SESSION_CROSS_SITE === '1' ||
    process.env.SESSION_CROSS_SITE === 'true';

  if (isProd || sessionCrossSite) {
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.set('trust proxy', 1);
  }

  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? ['https://talentperformer.com', 'https://www.talentperformer.com', frontendOrigin]
        : true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders:
      'Content-Type,Authorization,X-Requested-With,Range,Cache-Control,apollo-require-preflight,x-apollo-operation-name',
  });

  const sessionSecret = process.env.SESSION_SECRET ?? 'dev-session-secret-change-me';
  const sessionCookieName = process.env.SESSION_COOKIE_NAME ?? 'tp.sid';

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    throw new Error('REDIS_URL is required for sessions');
  }

  const redisClient = createClient({ url: redisUrl });
  await redisClient.connect();

  const store = new RedisStore({
    client: redisClient,
    prefix: 'tp:sess:',
  });

  app.use(
    session({
      name: sessionCookieName,
      store,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: sessionCrossSite ? 'none' : 'lax',
        secure: sessionCrossSite,
      },
    }),
  );

  const httpApp = app.getHttpAdapter().getInstance();
  httpApp.use(
    '/graphql',
    graphqlUploadExpress({
      maxFileSize: 30 * 1024 * 1024,
      maxFiles: 10,
    }),
  );

  const port = configService.get<number>('general.port');
  await app.listen(port);

  console.log(`Gateway is running on: http://localhost:${port}/graphql`);
}

bootstrap();

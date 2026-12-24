import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { controleOrigine, ORIGINE_FRONT } from './common/csrf';
import { validation } from './common/validation';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: ORIGINE_FRONT, credentials: true });
  app.use(cookieParser());
  app.use(controleOrigine); // après cookieParser, car il lit le cookie
  app.useGlobalPipes(validation);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
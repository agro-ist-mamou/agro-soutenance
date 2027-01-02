import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { GoogleCookiesService } from './google/google-cookies';
import { GoogleController } from './google/google.controller';
import { GoogleOAuthClientService, VERIFIEUR_GOOGLE } from './google/google-verifier';
import { GoogleService } from './google/google.service';
import { ENVOI_CODE, choisirEnvoiCode } from './password/envoi-code';
import { PasswordController } from './password/password.controller';
import { PasswordService } from './password/password.service';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [AuthController, PasswordController, GoogleController],
  providers: [
    AuthService,
    AuthGuard,
    PasswordService,
    GoogleService,
    GoogleCookiesService,
    // Faux envoi en développement ; démarrage refusé en production sans fournisseur réel
    { provide: ENVOI_CODE, useFactory: choisirEnvoiCode },
    { provide: VERIFIEUR_GOOGLE, useClass: GoogleOAuthClientService },
  ],
  exports: [JwtModule, AuthGuard],
})
export class AuthModule {}

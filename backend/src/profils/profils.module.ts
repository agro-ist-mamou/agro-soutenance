import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ProfilsController } from './profils.controller';
import { ProfilsService } from './profils.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ProfilsController],
  providers: [ProfilsService],
})
export class ProfilsModule {}
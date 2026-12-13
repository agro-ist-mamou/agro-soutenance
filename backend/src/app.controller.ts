import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService, // fourni par PrismaModule
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health') // adresse : /api/health
  async health() {
    await this.prisma.$queryRaw`SELECT 1`; // simple question à la base
    return { api: 'ok', base: 'ok' };
  }
}
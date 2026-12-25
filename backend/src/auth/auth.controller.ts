import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import { AuthGuard } from './auth.guard';
import type { RequeteConnectee } from './auth.guard';
import { AuthService } from './auth.service';
import { NOM_COOKIE, optionsCookie } from './cookie';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { versReponse } from './utilisateur-reponse';
import { limiteConnexion, limiteInscription } from './limite';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly jwt: JwtService,
  ) {}

  @Post('register')
  @UseGuards(limiteInscription)
  async inscrire(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.inscrire(dto);
    await this.ouvrirSession(res, user.id);
    return { user };
  }

  @Post('login')
  @UseGuards(limiteConnexion)
  @HttpCode(200)
  async connecter(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.connecter(dto);
    await this.ouvrirSession(res, user.id);
    return { user };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  moi(@Req() req: RequeteConnectee) {
    return { user: versReponse(req.utilisateur) };
  }

  @Post('logout')
  @HttpCode(204)
  deconnecter(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(NOM_COOKIE, optionsCookie);
  }

  private async ouvrirSession(res: Response, id: number) {
    const jeton = await this.jwt.signAsync({ sub: String(id) });
    res.cookie(NOM_COOKIE, jeton, {
      ...optionsCookie,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
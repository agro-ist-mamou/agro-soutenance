import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  limiteForgotIdentifiant,
  limiteForgotIp,
  limiteForgotIpIdentifiant,
  limiteReset,
  limiteVerifyOtp,
} from '../limite';
import { ForgotDto, ResetDto, VerifyOtpDto } from './dto/password.dto';
import { PasswordService } from './password.service';

@Controller('auth/password')
export class PasswordController {
  constructor(private readonly password: PasswordService) {}

  @Post('forgot')
  @HttpCode(200)
  @UseGuards(limiteForgotIpIdentifiant, limiteForgotIdentifiant, limiteForgotIp)
  forgot(@Body() dto: ForgotDto) {
    // Aucun await : tout ce qui dépend du compte se fait après la réponse (contrat 3a, 2.1)
    this.password.demander(dto.identifiant);
    return { message: 'Si un compte existe, un code a été envoyé.' };
  }

  @Post('verify-otp')
  @HttpCode(200)
  @UseGuards(limiteVerifyOtp)
  async verifier(@Body() dto: VerifyOtpDto) {
    await this.password.verifier(dto.identifiant, dto.code);
    return { valide: true };
  }

  @Post('reset')
  @HttpCode(204)
  @UseGuards(limiteReset)
  async reinitialiser(@Body() dto: ResetDto) {
    await this.password.reinitialiser(dto.identifiant, dto.code, dto.nouveauMotDePasse);
  }
}
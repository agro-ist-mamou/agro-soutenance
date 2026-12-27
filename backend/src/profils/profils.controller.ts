import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { RequeteConnectee } from '../auth/auth.guard';
import { CreateProfilDto } from './dto/create-profil.dto';
import { UpdateProfilDto } from './dto/update-profil.dto';
import { lireId, ProfilsService } from './profils.service';

@Controller('profils')
@UseGuards(AuthGuard)
export class ProfilsController {
  constructor(private readonly profils: ProfilsService) {}

  @Post()
  async creer(@Body() dto: CreateProfilDto, @Req() req: RequeteConnectee) {
    return { profil: await this.profils.creer(req.utilisateur.idUtilisateur, dto) };
  }

  @Get(':id')
  async lire(@Param('id') id: string, @Req() req: RequeteConnectee) {
    return { profil: await this.profils.lire(req.utilisateur.idUtilisateur, lireId(id)) };
  }

  @Patch(':id')
  async modifier(@Param('id') id: string, @Body() dto: UpdateProfilDto, @Req() req: RequeteConnectee) {
    return { profil: await this.profils.modifier(req.utilisateur.idUtilisateur, lireId(id), dto) };
  }
}
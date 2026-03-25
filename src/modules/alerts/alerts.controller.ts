import {
  Controller, Post, Get, Param, Patch, Delete,
  Body, UseGuards, Request, Query, BadRequestException,
} from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AlertStatus } from '../../database/entities/alert.entity';
import { UserRole } from '../../database/entities/user.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Alerts')
@ApiBearerAuth()
@Controller('alerts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  // ──────────────────────────────────────────────────────
  // POST /alerts  — tous les utilisateurs authentifiés
  // ──────────────────────────────────────────────────────
  @Post()
  @ApiOperation({ summary: 'Créer une alerte (tous rôles)' })
  async create(@Body() body: CreateAlertDto, @Request() req: any) {
    return this.alertsService.create(body, req.user.id);
  }

  // ──────────────────────────────────────────────────────
  // GET /alerts  — ADMIN / SUPERVISOR uniquement (toutes alertes)
  // ──────────────────────────────────────────────────────
  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Toutes les alertes actives (ADMIN/SUPERVISOR uniquement)' })
  async findAll() {
    return this.alertsService.findAll();
  }

  // ──────────────────────────────────────────────────────
  // GET /alerts/near/urgent  — USER: urgences proches seulement
  // ──────────────────────────────────────────────────────
  @Get('near/urgent')
  @Roles(UserRole.USER)
  @ApiOperation({ summary: 'Alertes URGENT proches — réservé aux acteurs (USER)' })
  @ApiQuery({ name: 'lng', required: true })
  @ApiQuery({ name: 'lat', required: true })
  @ApiQuery({ name: 'radius', required: false, description: 'Rayon en mètres (défaut: 5000)' })
  async findUrgentNear(
    @Query('lng') lng: string,
    @Query('lat') lat: string,
    @Query('radius') radius?: string,
  ) {
    const parsedLng = parseFloat(lng);
    const parsedLat = parseFloat(lat);
    if (isNaN(parsedLng) || isNaN(parsedLat)) {
      throw new BadRequestException('Les coordonnées lng et lat sont requises et doivent être valides');
    }
    return this.alertsService.findUrgentNear(parsedLng, parsedLat, parseInt(radius ?? '5000') || 5000);
  }

  // ──────────────────────────────────────────────────────
  // GET /alerts/near  — ADMIN/SUPERVISOR: tous types proches
  // ──────────────────────────────────────────────────────
  @Get('near')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Toutes les alertes proches (tous types) — ADMIN/SUPERVISOR' })
  @ApiQuery({ name: 'lng', required: true })
  @ApiQuery({ name: 'lat', required: true })
  @ApiQuery({ name: 'radius', required: false })
  async findNear(
    @Query('lng') lng: string,
    @Query('lat') lat: string,
    @Query('radius') radius?: string,
  ) {
    const parsedLng = parseFloat(lng);
    const parsedLat = parseFloat(lat);
    if (isNaN(parsedLng) || isNaN(parsedLat)) {
      throw new BadRequestException('Les coordonnées lng et lat sont requises et doivent être valides');
    }
    return this.alertsService.findNear(parsedLng, parsedLat, parseInt(radius ?? '5000') || 5000);
  }

  // ──────────────────────────────────────────────────────
  // GET /alerts/:id/reporter  — ADMIN/SUPERVISOR: position + identité du signalant
  // Utile pour localiser un citoyen en danger (ex: enlèvement)
  // ──────────────────────────────────────────────────────
  @Get(':id/reporter')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Infos du signalant + coordonnées (ADMIN/SUPERVISOR)' })
  async getReporterInfo(@Param('id') id: string) {
    return this.alertsService.getReporterInfo(id);
  }

  // ──────────────────────────────────────────────────────
  // GET /alerts/:id  — ADMIN/SUPERVISOR uniquement
  // ──────────────────────────────────────────────────────
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Détail d\'une alerte (ADMIN/SUPERVISOR)' })
  async findOne(@Param('id') id: string) {
    return this.alertsService.findOne(id);
  }

  // ──────────────────────────────────────────────────────
  // PATCH /alerts/:id  — ADMIN/SUPERVISOR: changer le statut
  // ──────────────────────────────────────────────────────
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Changer le statut d\'une alerte (ADMIN/SUPERVISOR)' })
  async updateStatus(@Param('id') id: string, @Body('status') status: AlertStatus) {
    return this.alertsService.updateStatus(id, status);
  }

  // ──────────────────────────────────────────────────────
  // DELETE /alerts/:id  — ADMIN/SUPERVISOR uniquement
  // ──────────────────────────────────────────────────────
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  @ApiOperation({ summary: 'Supprimer une alerte (ADMIN/SUPERVISOR)' })
  async remove(@Param('id') id: string) {
    return this.alertsService.remove(id);
  }
}

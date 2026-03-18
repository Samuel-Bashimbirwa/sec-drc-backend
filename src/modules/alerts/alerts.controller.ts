import { Controller, Post, Get, Param, Patch, Body, UseGuards, Request, Query } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AlertStatus } from '../../database/entities/alert.entity';

@Controller('api/v1/alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Post()
  async create(@Body() body: any, @Request() req: any) {
    return this.alertsService.create(body, req.user.id);
  }

  @Get()
  async findAll() {
    return this.alertsService.findAll();
  }

  @Get('near')
  async findNear(@Query('lng') lng: string, @Query('lat') lat: string, @Query('radius') radius: string) {
    return this.alertsService.findNear(parseFloat(lng), parseFloat(lat), parseInt(radius) || 5000);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.alertsService.findOne(id);
  }

  @Patch(':id')
  async updateStatus(@Param('id') id: string, @Body('status') status: AlertStatus) {
    return this.alertsService.updateStatus(id, status);
  }
}

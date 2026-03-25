import { Controller, Post, Body, UseGuards, Request, Delete, Param } from '@nestjs/common';
import { DevicesService } from './devices.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateDeviceDto } from './dto/create-device.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Devices')
@ApiBearerAuth()
@Controller('devices')
@UseGuards(JwtAuthGuard)
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  async create(@Body() body: CreateDeviceDto, @Request() req: any) {
    return this.devicesService.create(req.user.id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req: any) {
    return this.devicesService.remove(id, req.user.id);
  }
}

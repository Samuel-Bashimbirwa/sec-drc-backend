import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alert } from '../../database/entities/alert.entity';
import { AlertEvent } from '../../database/entities/alert-event.entity';
import { AlertAcknowledgement } from '../../database/entities/alert-acknowledgement.entity';
import { AlertsService } from './alerts.service';
import { AlertsController } from './alerts.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alert, AlertEvent, AlertAcknowledgement]),
  ],
  providers: [AlertsService, RolesGuard],
  controllers: [AlertsController],
  exports: [AlertsService],
})
export class AlertsModule {}

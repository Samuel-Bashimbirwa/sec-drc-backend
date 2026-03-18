import { AlertsService } from './alerts.service';
import { AlertStatus } from '../../database/entities/alert.entity';
export declare class AlertsController {
    private alertsService;
    constructor(alertsService: AlertsService);
    create(body: any, req: any): Promise<import("../../database/entities/alert.entity").Alert>;
    findAll(): Promise<import("../../database/entities/alert.entity").Alert[]>;
    findNear(lng: string, lat: string, radius: string): Promise<import("../../database/entities/alert.entity").Alert[]>;
    findOne(id: string): Promise<import("../../database/entities/alert.entity").Alert | null>;
    updateStatus(id: string, status: AlertStatus): Promise<import("../../database/entities/alert.entity").Alert>;
}

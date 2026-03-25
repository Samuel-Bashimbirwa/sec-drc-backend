import { AlertsService } from './alerts.service';
import { AlertStatus } from '../../database/entities/alert.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
export declare class AlertsController {
    private alertsService;
    constructor(alertsService: AlertsService);
    create(body: CreateAlertDto, req: any): Promise<import("../../database/entities/alert.entity").Alert>;
    findAll(): Promise<import("../../database/entities/alert.entity").Alert[]>;
    findUrgentNear(lng: string, lat: string, radius?: string): Promise<import("../../database/entities/alert.entity").Alert[]>;
    findNear(lng: string, lat: string, radius?: string): Promise<import("../../database/entities/alert.entity").Alert[]>;
    getReporterInfo(id: string): Promise<{
        reporter: Partial<import("../../database/entities/user.entity").User>;
        coordinates: number[];
    }>;
    findOne(id: string): Promise<import("../../database/entities/alert.entity").Alert | null>;
    updateStatus(id: string, status: AlertStatus): Promise<import("../../database/entities/alert.entity").Alert>;
    remove(id: string): Promise<{
        message: string;
    }>;
}

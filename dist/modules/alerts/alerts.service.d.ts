import { Repository } from 'typeorm';
import { Alert, AlertStatus } from '../../database/entities/alert.entity';
import { AlertEvent } from '../../database/entities/alert-event.entity';
import { User } from '../../database/entities/user.entity';
export declare class AlertsService {
    private alertRepository;
    private alertEventRepository;
    private redis;
    constructor(alertRepository: Repository<Alert>, alertEventRepository: Repository<AlertEvent>);
    publishEvent(eventType: string, payload: any): Promise<void>;
    checkRateLimit(userId: string): Promise<void>;
    recordRateLimit(userId: string): Promise<void>;
    create(createData: any, userId: string): Promise<Alert>;
    findAll(): Promise<Alert[]>;
    findUrgentNear(lng: number, lat: number, radius: number): Promise<Alert[]>;
    findNear(lng: number, lat: number, radius: number): Promise<Alert[]>;
    findOne(id: string): Promise<Alert | null>;
    getReporterInfo(id: string): Promise<{
        reporter: Partial<User>;
        coordinates: number[];
    }>;
    updateStatus(id: string, status: AlertStatus): Promise<Alert>;
    remove(id: string): Promise<{
        message: string;
    }>;
    handleCronExpiration(): Promise<void>;
}

import { User } from './user.entity';
import type { Point } from 'geojson';
export declare enum AlertStatus {
    ACTIVE = "ACTIVE",
    EXPIRED = "EXPIRED",
    RESOLVED = "RESOLVED"
}
export declare enum AlertType {
    SIGNAL = "SIGNAL",
    VIGILANCE = "VIGILANCE",
    HELP = "HELP",
    URGENT = "URGENT"
}
export declare class Alert {
    id: string;
    type: AlertType;
    location: Point;
    radius_meters: number;
    confirmation_count: number;
    created_by: string;
    creator: User;
    status: AlertStatus;
    created_at: Date;
    expires_at: Date;
}

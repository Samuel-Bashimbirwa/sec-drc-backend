import { Alert } from './alert.entity';
export declare enum AlertEventType {
    CREATED = "alert_created",
    UPDATED = "alert_updated",
    RESOLVED = "alert_resolved",
    EXPIRED = "alert_expired"
}
export declare class AlertEvent {
    id: string;
    alert_id: string;
    alert: Alert;
    event_type: AlertEventType;
    metadata: any;
    created_at: Date;
}

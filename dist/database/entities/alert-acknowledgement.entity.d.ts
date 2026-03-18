import { Alert } from './alert.entity';
import { User } from './user.entity';
export declare class AlertAcknowledgement {
    id: string;
    alert_id: string;
    alert: Alert;
    supervisor_id: string;
    supervisor: User;
    created_at: Date;
}

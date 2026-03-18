import { User } from './user.entity';
export declare class Session {
    id: string;
    user_id: string;
    user: User;
    refresh_token: string;
    created_at: Date;
    expires_at: Date;
}

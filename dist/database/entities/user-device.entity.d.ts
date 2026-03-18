import { User } from './user.entity';
export declare enum DeviceType {
    ANDROID = "ANDROID",
    IOS = "IOS",
    WEB = "WEB"
}
export declare class UserDevice {
    id: string;
    user_id: string;
    user: User;
    device_type: DeviceType;
    push_token: string;
    created_at: Date;
}

import { DeviceType } from '../../../database/entities/user-device.entity';
export declare class CreateDeviceDto {
    device_type: DeviceType;
    push_token?: string;
}

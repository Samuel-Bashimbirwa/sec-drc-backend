import { IsEnum, IsOptional, IsString } from 'class-validator';
import { DeviceType } from '../../../database/entities/user-device.entity';

export class CreateDeviceDto {
  @IsEnum(DeviceType, { message: `device_type doit être: ${Object.values(DeviceType).join(', ')}` })
  device_type: DeviceType;

  @IsOptional()
  @IsString()
  push_token?: string;
}

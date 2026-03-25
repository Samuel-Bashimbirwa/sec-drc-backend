import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';
export declare class DevicesController {
    private readonly devicesService;
    constructor(devicesService: DevicesService);
    create(body: CreateDeviceDto, req: any): Promise<import("../../database/entities/user-device.entity").UserDevice>;
    remove(id: string, req: any): Promise<void>;
}

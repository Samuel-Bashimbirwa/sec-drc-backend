import { DevicesService } from './devices.service';
export declare class DevicesController {
    private readonly devicesService;
    constructor(devicesService: DevicesService);
    create(body: any, req: any): Promise<import("../../database/entities/user-device.entity").UserDevice>;
    remove(id: string, req: any): Promise<void>;
}

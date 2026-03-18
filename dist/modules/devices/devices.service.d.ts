import { Repository } from 'typeorm';
import { UserDevice } from '../../database/entities/user-device.entity';
export declare class DevicesService {
    private readonly deviceRepository;
    constructor(deviceRepository: Repository<UserDevice>);
    create(userId: string, createData: any): Promise<UserDevice>;
    remove(id: string, userId: string): Promise<void>;
}

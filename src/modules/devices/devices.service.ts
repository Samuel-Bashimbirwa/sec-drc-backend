import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDevice } from '../../database/entities/user-device.entity';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(UserDevice)
    private readonly deviceRepository: Repository<UserDevice>,
  ) { }

  async create(userId: string, createData: any): Promise<UserDevice> {
    const device = this.deviceRepository.create({
      ...createData,
      user_id: userId,
    } as UserDevice);
    return this.deviceRepository.save(device);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.deviceRepository.delete({ id, user_id: userId });
  }
}

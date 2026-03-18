import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findOne(id: string): Promise<import("../../database/entities/user.entity").User | null>;
    update(id: string, updateData: any): Promise<import("../../database/entities/user.entity").User | null>;
}

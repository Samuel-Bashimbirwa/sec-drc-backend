import { UserRole } from '../../../database/entities/user.entity';
export declare class RegisterDto {
    email: string;
    password: string;
    role?: UserRole.USER | UserRole.SUPERVISOR;
    first_name?: string;
    last_name?: string;
    address_reference?: string;
    birth_date?: string;
}

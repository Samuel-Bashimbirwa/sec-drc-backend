import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { Session } from '../../database/entities/session.entity';
import { Repository } from 'typeorm';
export declare class AuthService {
    private usersService;
    private jwtService;
    private sessionRepository;
    constructor(usersService: UsersService, jwtService: JwtService, sessionRepository: Repository<Session>);
    validateUser(email: string, pass: string): Promise<any>;
    login(user: any): Promise<{
        access_token: string;
        refresh_token: string;
        user: any;
    }>;
    register(registerDto: any): Promise<{
        access_token: string;
        refresh_token: string;
        user: any;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
}

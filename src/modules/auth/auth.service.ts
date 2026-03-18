import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../database/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Session } from '../../database/entities/session.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(pass, user.password_hash)) {
      const { password_hash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const session = this.sessionRepository.create({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: expiresAt,
    });
    await this.sessionRepository.save(session);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async register(registerDto: any) {
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(registerDto.password, salt);
    
    const user = await this.usersService.create({
      email: registerDto.email,
      password_hash: hash,
      role: UserRole.USER,
    });
    
    return this.login(user);
  }

  async logout(userId: string) {
    await this.sessionRepository.delete({ user_id: userId });
    return { message: 'Logged out successfully' };
  }
}

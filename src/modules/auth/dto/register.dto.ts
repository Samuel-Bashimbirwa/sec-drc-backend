import { IsEmail, IsEnum, IsOptional, IsString, MinLength, IsDateString } from 'class-validator';
import { UserRole } from '../../../database/entities/user.entity';

export class RegisterDto {
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  password: string;

  /**
   * Rôle choisi lors de l'inscription.
   * Seuls USER et SUPERVISOR sont acceptables depuis le frontend.
   * ADMIN est réservé et ne peut pas être choisi à l'inscription.
   */
  @IsOptional()
  @IsEnum([UserRole.USER, UserRole.SUPERVISOR], {
    message: `Le rôle doit être : ${UserRole.USER} ou ${UserRole.SUPERVISOR}`,
  })
  role?: UserRole.USER | UserRole.SUPERVISOR;

  @IsString()
  @IsOptional()
  first_name?: string;

  @IsString()
  @IsOptional()
  last_name?: string;

  @IsString()
  @IsOptional()
  address_reference?: string;

  @IsDateString()
  @IsOptional()
  birth_date?: string;
}

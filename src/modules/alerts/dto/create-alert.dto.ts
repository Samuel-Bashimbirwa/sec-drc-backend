import { IsEnum, IsNumber, Max, Min } from 'class-validator';
import { AlertType } from '../../../database/entities/alert.entity';

export class CreateAlertDto {
  @IsEnum(AlertType, { message: `type doit être: ${Object.values(AlertType).join(', ')}` })
  type: AlertType;

  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;

  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;
}

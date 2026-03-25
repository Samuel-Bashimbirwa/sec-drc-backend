import { AlertType } from '../../../database/entities/alert.entity';
export declare class CreateAlertDto {
    type: AlertType;
    lng: number;
    lat: number;
}

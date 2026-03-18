import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import type { Point } from 'geojson';

export enum AlertStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  RESOLVED = 'RESOLVED',
}

export enum AlertType {
  SIGNAL = 'SIGNAL',
  VIGILANCE = 'VIGILANCE',
  HELP = 'HELP',
  URGENT = 'URGENT',
}

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: AlertType })
  type: AlertType;

  @Index({ spatial: true })
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  location: Point;

  @Column({ type: 'int', default: 80 })
  radius_meters: number;

  @Column({ type: 'int', default: 0 })
  confirmation_count: number;

  @Column()
  created_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({ type: 'enum', enum: AlertStatus, default: AlertStatus.ACTIVE })
  status: AlertStatus;

  @CreateDateColumn()
  created_at: Date;

  @Column()
  expires_at: Date;
}

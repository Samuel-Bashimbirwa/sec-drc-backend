import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Alert } from './alert.entity';

export enum AlertEventType {
  CREATED = 'alert_created',
  UPDATED = 'alert_updated',
  RESOLVED = 'alert_resolved',
  EXPIRED = 'alert_expired',
}

@Entity('alert_events')
export class AlertEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  alert_id: string;

  @ManyToOne(() => Alert)
  @JoinColumn({ name: 'alert_id' })
  alert: Alert;

  @Column({ type: 'enum', enum: AlertEventType })
  event_type: AlertEventType;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @CreateDateColumn()
  created_at: Date;
}

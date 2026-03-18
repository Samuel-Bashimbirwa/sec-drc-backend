import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Alert } from './alert.entity';
import { User } from './user.entity';

@Entity('alert_acknowledgements')
export class AlertAcknowledgement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  alert_id: string;

  @ManyToOne(() => Alert)
  @JoinColumn({ name: 'alert_id' })
  alert: Alert;

  @Column()
  supervisor_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'supervisor_id' })
  supervisor: User;

  @CreateDateColumn()
  created_at: Date;
}

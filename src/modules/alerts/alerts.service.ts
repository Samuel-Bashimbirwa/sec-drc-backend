import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Alert, AlertStatus, AlertType } from '../../database/entities/alert.entity';
import { AlertEvent, AlertEventType } from '../../database/entities/alert-event.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import Redis from 'ioredis';

@Injectable()
export class AlertsService {
  private redis: Redis;

  constructor(
    @InjectRepository(Alert)
    private alertRepository: Repository<Alert>,
    @InjectRepository(AlertEvent)
    private alertEventRepository: Repository<AlertEvent>,
  ) {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
  }

  async publishEvent(eventType: string, payload: any) {
    await this.redis.publish('alerts_channel', JSON.stringify({ eventType, payload }));
  }

  async checkRateLimit(userId: string): Promise<void> {
    const key = `rate_limit:alerts:${userId}`;
    const current = await this.redis.llen(key);
    if (current >= 5) {
      throw new BadRequestException('Rate limit exceeded: max 5 alerts per 10 minutes');
    }
  }

  async recordRateLimit(userId: string): Promise<void> {
    const key = `rate_limit:alerts:${userId}`;
    await this.redis.lpush(key, Date.now().toString());
    await this.redis.expire(key, 600);
  }

  async create(createData: any, userId: string): Promise<Alert> {
    await this.checkRateLimit(userId);

    const { type, lng, lat } = createData;
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    const existingAlert = await this.alertRepository
      .createQueryBuilder('alert')
      .where('alert.type = :type', { type })
      .andWhere('alert.status = :status', { status: AlertStatus.ACTIVE })
      .andWhere('alert.created_at > :timeLimit', { timeLimit: fiveMinsAgo })
      .andWhere(`ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, 80)`)
      .setParameters({ lng, lat })
      .getOne();

    if (existingAlert) {
      existingAlert.confirmation_count += 1;
      const updated = await this.alertRepository.save(existingAlert);
      
      await this.alertEventRepository.save(this.alertEventRepository.create({
        alert_id: updated.id,
        event_type: AlertEventType.UPDATED,
        metadata: { reason: 'duplication_merge', new_count: updated.confirmation_count }
      }));
      
      this.publishEvent('alert_updated', updated);
      await this.recordRateLimit(userId);
      return updated;
    }

    const expiresAt = new Date();
    switch(type) {
      case AlertType.SIGNAL: expiresAt.setMinutes(expiresAt.getMinutes() + 30); break;
      case AlertType.VIGILANCE: expiresAt.setHours(expiresAt.getHours() + 1); break;
      case AlertType.HELP: expiresAt.setHours(expiresAt.getHours() + 2); break;
      case AlertType.URGENT: expiresAt.setHours(expiresAt.getHours() + 4); break;
    }

    const newAlert = this.alertRepository.create({
      type,
      location: { type: 'Point', coordinates: [lng, lat] },
      created_by: userId,
      expires_at: expiresAt,
    });

    const saved = await this.alertRepository.save(newAlert);

    await this.alertEventRepository.save(this.alertEventRepository.create({
      alert_id: saved.id,
      event_type: AlertEventType.CREATED,
    }));

    this.publishEvent('alert_created', saved);
    await this.recordRateLimit(userId);
    return saved;
  }

  async findAll(): Promise<Alert[]> {
    return this.alertRepository.find({ where: { status: AlertStatus.ACTIVE } });
  }

  async findNear(lng: number, lat: number, radius: number): Promise<Alert[]> {
    return this.alertRepository
      .createQueryBuilder('alert')
      .where('alert.status = :status', { status: AlertStatus.ACTIVE })
      .andWhere(`ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)`)
      .setParameters({ lng, lat, radius })
      .getMany();
  }

  async findOne(id: string): Promise<Alert | null> {
    return this.alertRepository.findOne({ where: { id } });
  }

  async updateStatus(id: string, status: AlertStatus): Promise<Alert> {
    const alert = await this.findOne(id);
    if (!alert) throw new BadRequestException('Alert not found');
    
    alert.status = status;
    const updated = await this.alertRepository.save(alert);

    let eventType = AlertEventType.UPDATED;
    if (status === AlertStatus.RESOLVED) eventType = AlertEventType.RESOLVED;
    if (status === AlertStatus.EXPIRED) eventType = AlertEventType.EXPIRED;

    await this.alertEventRepository.save(this.alertEventRepository.create({
      alert_id: alert.id,
      event_type: eventType,
    }));

    this.publishEvent(eventType, updated);
    return updated;
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronExpiration() {
    const now = new Date();
    const expiredAlerts = await this.alertRepository.find({
      where: {
        status: AlertStatus.ACTIVE,
        expires_at: LessThan(now),
      }
    });

    for (const alert of expiredAlerts) {
      alert.status = AlertStatus.EXPIRED;
      await this.alertRepository.save(alert);

      await this.alertEventRepository.save(this.alertEventRepository.create({
        alert_id: alert.id,
        event_type: AlertEventType.EXPIRED,
      }));

      this.publishEvent('alert_expired', alert);
    }
  }
}

import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Alert, AlertStatus, AlertType } from '../../database/entities/alert.entity';
import { AlertEvent, AlertEventType } from '../../database/entities/alert-event.entity';
import { User, UserRole } from '../../database/entities/user.entity';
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

  // ─────────────────────────────────────────────
  // REDIS
  // ─────────────────────────────────────────────

  async publishEvent(eventType: string, payload: any) {
    try {
      await this.redis.publish('alerts_channel', JSON.stringify({ eventType, payload }));
    } catch (e) {
      console.error('[Redis] Erreur de publication d\'événement:', e.message);
    }
  }

  async checkRateLimit(userId: string): Promise<void> {
    try {
      const key = `rate_limit:alerts:${userId}`;
      const current = await this.redis.llen(key);
      if (current >= 5) {
        throw new BadRequestException('Rate limit exceeded: max 5 alerts per 10 minutes');
      }
    } catch (e) {
      if (e instanceof BadRequestException) throw e;
      console.warn('[Redis] Rate limit indisponible, on continue:', e.message);
    }
  }

  async recordRateLimit(userId: string): Promise<void> {
    try {
      const key = `rate_limit:alerts:${userId}`;
      await this.redis.lpush(key, Date.now().toString());
      await this.redis.expire(key, 600);
    } catch (e) {
      console.warn('[Redis] Impossible d\'enregistrer le rate limit:', e.message);
    }
  }

  // ─────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────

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
    switch (type) {
      case AlertType.SIGNAL:    expiresAt.setMinutes(expiresAt.getMinutes() + 30); break;
      case AlertType.VIGILANCE: expiresAt.setHours(expiresAt.getHours() + 1);     break;
      case AlertType.HELP:      expiresAt.setHours(expiresAt.getHours() + 2);     break;
      case AlertType.URGENT:    expiresAt.setHours(expiresAt.getHours() + 4);     break;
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

  // ─────────────────────────────────────────────
  // READ — ADMIN/SUPERVISOR: toutes les alertes actives
  // ─────────────────────────────────────────────

  async findAll(): Promise<Alert[]> {
    return this.alertRepository.find({
      where: { status: AlertStatus.ACTIVE },
      relations: ['creator'],
    });
  }

  // ─────────────────────────────────────────────
  // READ — USER: seulement les alertes URGENT à proximité
  // ─────────────────────────────────────────────

  async findUrgentNear(lng: number, lat: number, radius: number): Promise<Alert[]> {
    return this.alertRepository
      .createQueryBuilder('alert')
      .where('alert.status = :status', { status: AlertStatus.ACTIVE })
      .andWhere('alert.type = :type', { type: AlertType.URGENT })
      .andWhere(
        `ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)`,
      )
      .setParameters({ lng, lat, radius })
      .getMany();
  }

  // ─────────────────────────────────────────────
  // READ — ADMIN/SUPERVISOR: alertes proches (tous types)
  // ─────────────────────────────────────────────

  async findNear(lng: number, lat: number, radius: number): Promise<Alert[]> {
    return this.alertRepository
      .createQueryBuilder('alert')
      .where('alert.status = :status', { status: AlertStatus.ACTIVE })
      .andWhere(
        `ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)`,
      )
      .setParameters({ lng, lat, radius })
      .leftJoinAndSelect('alert.creator', 'creator')
      .getMany();
  }

  // ─────────────────────────────────────────────
  // READ — par ID
  // ─────────────────────────────────────────────

  async findOne(id: string): Promise<Alert | null> {
    return this.alertRepository.findOne({ where: { id }, relations: ['creator'] });
  }

  // ─────────────────────────────────────────────
  // READ — position du signalant (ADMIN/SUPERVISOR only)
  // Retourne email + coordonnées de l'alerte
  // ─────────────────────────────────────────────

  async getReporterInfo(id: string): Promise<{ reporter: Partial<User>; coordinates: number[] }> {
    const alert = await this.alertRepository
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.creator', 'creator')
      .where('alert.id = :id', { id })
      .getOne();

    if (!alert) throw new NotFoundException('Alerte introuvable');

    const { password_hash, ...safeReporter } = alert.creator as any;
    const coords = (alert.location as any).coordinates as number[];

    return {
      reporter: safeReporter,
      coordinates: coords,
    };
  }

  // ─────────────────────────────────────────────
  // UPDATE STATUS (ADMIN/SUPERVISOR only)
  // ─────────────────────────────────────────────

  async updateStatus(id: string, status: AlertStatus): Promise<Alert> {
    const alert = await this.findOne(id);
    if (!alert) throw new NotFoundException('Alerte introuvable');

    alert.status = status;
    const updated = await this.alertRepository.save(alert);

    let eventType = AlertEventType.UPDATED;
    if (status === AlertStatus.RESOLVED) eventType = AlertEventType.RESOLVED;
    if (status === AlertStatus.EXPIRED)  eventType = AlertEventType.EXPIRED;

    await this.alertEventRepository.save(this.alertEventRepository.create({
      alert_id: alert.id,
      event_type: eventType,
    }));

    this.publishEvent(eventType, updated);
    return updated;
  }

  // ─────────────────────────────────────────────
  // DELETE (ADMIN/SUPERVISOR only)
  // ─────────────────────────────────────────────

  async remove(id: string): Promise<{ message: string }> {
    const alert = await this.findOne(id);
    if (!alert) throw new NotFoundException('Alerte introuvable');

    await this.alertEventRepository.delete({ alert_id: id });
    await this.alertRepository.remove(alert);

    this.publishEvent('alert_deleted', { id });
    return { message: `Alerte ${id} supprimée avec succès` };
  }

  // ─────────────────────────────────────────────
  // CRON: expiration automatique toutes les minutes
  // ─────────────────────────────────────────────

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronExpiration() {
    const now = new Date();
    const expiredAlerts = await this.alertRepository.find({
      where: {
        status: AlertStatus.ACTIVE,
        expires_at: LessThan(now),
      },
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

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const alert_entity_1 = require("../../database/entities/alert.entity");
const alert_event_entity_1 = require("../../database/entities/alert-event.entity");
const schedule_1 = require("@nestjs/schedule");
const ioredis_1 = __importDefault(require("ioredis"));
let AlertsService = class AlertsService {
    alertRepository;
    alertEventRepository;
    redis;
    constructor(alertRepository, alertEventRepository) {
        this.alertRepository = alertRepository;
        this.alertEventRepository = alertEventRepository;
        this.redis = new ioredis_1.default({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
        });
    }
    async publishEvent(eventType, payload) {
        try {
            await this.redis.publish('alerts_channel', JSON.stringify({ eventType, payload }));
        }
        catch (e) {
            console.error('[Redis] Erreur de publication d\'événement:', e.message);
        }
    }
    async checkRateLimit(userId) {
        try {
            const key = `rate_limit:alerts:${userId}`;
            const current = await this.redis.llen(key);
            if (current >= 5) {
                throw new common_1.BadRequestException('Rate limit exceeded: max 5 alerts per 10 minutes');
            }
        }
        catch (e) {
            if (e instanceof common_1.BadRequestException)
                throw e;
            console.warn('[Redis] Rate limit indisponible, on continue:', e.message);
        }
    }
    async recordRateLimit(userId) {
        try {
            const key = `rate_limit:alerts:${userId}`;
            await this.redis.lpush(key, Date.now().toString());
            await this.redis.expire(key, 600);
        }
        catch (e) {
            console.warn('[Redis] Impossible d\'enregistrer le rate limit:', e.message);
        }
    }
    async create(createData, userId) {
        await this.checkRateLimit(userId);
        const { type, lng, lat } = createData;
        const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
        const existingAlert = await this.alertRepository
            .createQueryBuilder('alert')
            .where('alert.type = :type', { type })
            .andWhere('alert.status = :status', { status: alert_entity_1.AlertStatus.ACTIVE })
            .andWhere('alert.created_at > :timeLimit', { timeLimit: fiveMinsAgo })
            .andWhere(`ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, 80)`)
            .setParameters({ lng, lat })
            .getOne();
        if (existingAlert) {
            existingAlert.confirmation_count += 1;
            const updated = await this.alertRepository.save(existingAlert);
            await this.alertEventRepository.save(this.alertEventRepository.create({
                alert_id: updated.id,
                event_type: alert_event_entity_1.AlertEventType.UPDATED,
                metadata: { reason: 'duplication_merge', new_count: updated.confirmation_count }
            }));
            this.publishEvent('alert_updated', updated);
            await this.recordRateLimit(userId);
            return updated;
        }
        const expiresAt = new Date();
        switch (type) {
            case alert_entity_1.AlertType.SIGNAL:
                expiresAt.setMinutes(expiresAt.getMinutes() + 30);
                break;
            case alert_entity_1.AlertType.VIGILANCE:
                expiresAt.setHours(expiresAt.getHours() + 1);
                break;
            case alert_entity_1.AlertType.HELP:
                expiresAt.setHours(expiresAt.getHours() + 2);
                break;
            case alert_entity_1.AlertType.URGENT:
                expiresAt.setHours(expiresAt.getHours() + 4);
                break;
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
            event_type: alert_event_entity_1.AlertEventType.CREATED,
        }));
        this.publishEvent('alert_created', saved);
        await this.recordRateLimit(userId);
        return saved;
    }
    async findAll() {
        return this.alertRepository.find({
            where: { status: alert_entity_1.AlertStatus.ACTIVE },
            relations: ['creator'],
        });
    }
    async findUrgentNear(lng, lat, radius) {
        return this.alertRepository
            .createQueryBuilder('alert')
            .where('alert.status = :status', { status: alert_entity_1.AlertStatus.ACTIVE })
            .andWhere('alert.type = :type', { type: alert_entity_1.AlertType.URGENT })
            .andWhere(`ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)`)
            .setParameters({ lng, lat, radius })
            .getMany();
    }
    async findNear(lng, lat, radius) {
        return this.alertRepository
            .createQueryBuilder('alert')
            .where('alert.status = :status', { status: alert_entity_1.AlertStatus.ACTIVE })
            .andWhere(`ST_DWithin(alert.location::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)`)
            .setParameters({ lng, lat, radius })
            .leftJoinAndSelect('alert.creator', 'creator')
            .getMany();
    }
    async findOne(id) {
        return this.alertRepository.findOne({ where: { id }, relations: ['creator'] });
    }
    async getReporterInfo(id) {
        const alert = await this.alertRepository
            .createQueryBuilder('alert')
            .leftJoinAndSelect('alert.creator', 'creator')
            .where('alert.id = :id', { id })
            .getOne();
        if (!alert)
            throw new common_1.NotFoundException('Alerte introuvable');
        const { password_hash, ...safeReporter } = alert.creator;
        const coords = alert.location.coordinates;
        return {
            reporter: safeReporter,
            coordinates: coords,
        };
    }
    async updateStatus(id, status) {
        const alert = await this.findOne(id);
        if (!alert)
            throw new common_1.NotFoundException('Alerte introuvable');
        alert.status = status;
        const updated = await this.alertRepository.save(alert);
        let eventType = alert_event_entity_1.AlertEventType.UPDATED;
        if (status === alert_entity_1.AlertStatus.RESOLVED)
            eventType = alert_event_entity_1.AlertEventType.RESOLVED;
        if (status === alert_entity_1.AlertStatus.EXPIRED)
            eventType = alert_event_entity_1.AlertEventType.EXPIRED;
        await this.alertEventRepository.save(this.alertEventRepository.create({
            alert_id: alert.id,
            event_type: eventType,
        }));
        this.publishEvent(eventType, updated);
        return updated;
    }
    async remove(id) {
        const alert = await this.findOne(id);
        if (!alert)
            throw new common_1.NotFoundException('Alerte introuvable');
        await this.alertEventRepository.delete({ alert_id: id });
        await this.alertRepository.remove(alert);
        this.publishEvent('alert_deleted', { id });
        return { message: `Alerte ${id} supprimée avec succès` };
    }
    async handleCronExpiration() {
        const now = new Date();
        const expiredAlerts = await this.alertRepository.find({
            where: {
                status: alert_entity_1.AlertStatus.ACTIVE,
                expires_at: (0, typeorm_2.LessThan)(now),
            },
        });
        for (const alert of expiredAlerts) {
            alert.status = alert_entity_1.AlertStatus.EXPIRED;
            await this.alertRepository.save(alert);
            await this.alertEventRepository.save(this.alertEventRepository.create({
                alert_id: alert.id,
                event_type: alert_event_entity_1.AlertEventType.EXPIRED,
            }));
            this.publishEvent('alert_expired', alert);
        }
    }
};
exports.AlertsService = AlertsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AlertsService.prototype, "handleCronExpiration", null);
exports.AlertsService = AlertsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(alert_entity_1.Alert)),
    __param(1, (0, typeorm_1.InjectRepository)(alert_event_entity_1.AlertEvent)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map
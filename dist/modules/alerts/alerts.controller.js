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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertsController = void 0;
const common_1 = require("@nestjs/common");
const alerts_service_1 = require("./alerts.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const alert_entity_1 = require("../../database/entities/alert.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const create_alert_dto_1 = require("./dto/create-alert.dto");
const swagger_1 = require("@nestjs/swagger");
let AlertsController = class AlertsController {
    alertsService;
    constructor(alertsService) {
        this.alertsService = alertsService;
    }
    async create(body, req) {
        return this.alertsService.create(body, req.user.id);
    }
    async findAll() {
        return this.alertsService.findAll();
    }
    async findUrgentNear(lng, lat, radius) {
        const parsedLng = parseFloat(lng);
        const parsedLat = parseFloat(lat);
        if (isNaN(parsedLng) || isNaN(parsedLat)) {
            throw new common_1.BadRequestException('Les coordonnées lng et lat sont requises et doivent être valides');
        }
        return this.alertsService.findUrgentNear(parsedLng, parsedLat, parseInt(radius ?? '5000') || 5000);
    }
    async findNear(lng, lat, radius) {
        const parsedLng = parseFloat(lng);
        const parsedLat = parseFloat(lat);
        if (isNaN(parsedLng) || isNaN(parsedLat)) {
            throw new common_1.BadRequestException('Les coordonnées lng et lat sont requises et doivent être valides');
        }
        return this.alertsService.findNear(parsedLng, parsedLat, parseInt(radius ?? '5000') || 5000);
    }
    async getReporterInfo(id) {
        return this.alertsService.getReporterInfo(id);
    }
    async findOne(id) {
        return this.alertsService.findOne(id);
    }
    async updateStatus(id, status) {
        return this.alertsService.updateStatus(id, status);
    }
    async remove(id) {
        return this.alertsService.remove(id);
    }
};
exports.AlertsController = AlertsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Créer une alerte (tous rôles)' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_alert_dto_1.CreateAlertDto, Object]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Toutes les alertes actives (ADMIN/SUPERVISOR uniquement)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('near/urgent'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.USER),
    (0, swagger_1.ApiOperation)({ summary: 'Alertes URGENT proches — réservé aux acteurs (USER)' }),
    (0, swagger_1.ApiQuery)({ name: 'lng', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'lat', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'radius', required: false, description: 'Rayon en mètres (défaut: 5000)' }),
    __param(0, (0, common_1.Query)('lng')),
    __param(1, (0, common_1.Query)('lat')),
    __param(2, (0, common_1.Query)('radius')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "findUrgentNear", null);
__decorate([
    (0, common_1.Get)('near'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Toutes les alertes proches (tous types) — ADMIN/SUPERVISOR' }),
    (0, swagger_1.ApiQuery)({ name: 'lng', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'lat', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'radius', required: false }),
    __param(0, (0, common_1.Query)('lng')),
    __param(1, (0, common_1.Query)('lat')),
    __param(2, (0, common_1.Query)('radius')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "findNear", null);
__decorate([
    (0, common_1.Get)(':id/reporter'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Infos du signalant + coordonnées (ADMIN/SUPERVISOR)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "getReporterInfo", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Détail d\'une alerte (ADMIN/SUPERVISOR)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Changer le statut d\'une alerte (ADMIN/SUPERVISOR)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPERVISOR),
    (0, swagger_1.ApiOperation)({ summary: 'Supprimer une alerte (ADMIN/SUPERVISOR)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "remove", null);
exports.AlertsController = AlertsController = __decorate([
    (0, swagger_1.ApiTags)('Alerts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('alerts'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [alerts_service_1.AlertsService])
], AlertsController);
//# sourceMappingURL=alerts.controller.js.map
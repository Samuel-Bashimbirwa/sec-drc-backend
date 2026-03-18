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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertEvent = exports.AlertEventType = void 0;
const typeorm_1 = require("typeorm");
const alert_entity_1 = require("./alert.entity");
var AlertEventType;
(function (AlertEventType) {
    AlertEventType["CREATED"] = "alert_created";
    AlertEventType["UPDATED"] = "alert_updated";
    AlertEventType["RESOLVED"] = "alert_resolved";
    AlertEventType["EXPIRED"] = "alert_expired";
})(AlertEventType || (exports.AlertEventType = AlertEventType = {}));
let AlertEvent = class AlertEvent {
    id;
    alert_id;
    alert;
    event_type;
    metadata;
    created_at;
};
exports.AlertEvent = AlertEvent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AlertEvent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], AlertEvent.prototype, "alert_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => alert_entity_1.Alert),
    (0, typeorm_1.JoinColumn)({ name: 'alert_id' }),
    __metadata("design:type", alert_entity_1.Alert)
], AlertEvent.prototype, "alert", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: AlertEventType }),
    __metadata("design:type", String)
], AlertEvent.prototype, "event_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], AlertEvent.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AlertEvent.prototype, "created_at", void 0);
exports.AlertEvent = AlertEvent = __decorate([
    (0, typeorm_1.Entity)('alert_events')
], AlertEvent);
//# sourceMappingURL=alert-event.entity.js.map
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
exports.AlertAcknowledgement = void 0;
const typeorm_1 = require("typeorm");
const alert_entity_1 = require("./alert.entity");
const user_entity_1 = require("./user.entity");
let AlertAcknowledgement = class AlertAcknowledgement {
    id;
    alert_id;
    alert;
    supervisor_id;
    supervisor;
    created_at;
};
exports.AlertAcknowledgement = AlertAcknowledgement;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AlertAcknowledgement.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], AlertAcknowledgement.prototype, "alert_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => alert_entity_1.Alert),
    (0, typeorm_1.JoinColumn)({ name: 'alert_id' }),
    __metadata("design:type", alert_entity_1.Alert)
], AlertAcknowledgement.prototype, "alert", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], AlertAcknowledgement.prototype, "supervisor_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'supervisor_id' }),
    __metadata("design:type", user_entity_1.User)
], AlertAcknowledgement.prototype, "supervisor", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AlertAcknowledgement.prototype, "created_at", void 0);
exports.AlertAcknowledgement = AlertAcknowledgement = __decorate([
    (0, typeorm_1.Entity)('alert_acknowledgements')
], AlertAcknowledgement);
//# sourceMappingURL=alert-acknowledgement.entity.js.map
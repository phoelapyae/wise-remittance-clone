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
exports.KycGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const kyc_level_decorator_1 = require("../decorators/kyc-level.decorator");
let KycGuard = class KycGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const requiredLevel = this.reflector.getAllAndOverride(kyc_level_decorator_1.KYC_LEVEL_KEY, [context.getHandler(), context.getClass()]);
        if (requiredLevel === undefined)
            return true;
        const { user } = context.switchToHttp().getRequest();
        if (!user?.kycApproved) {
            throw new common_1.ForbiddenException('KYC not approved. Please complete your verification.');
        }
        if (user.kycLevel < requiredLevel) {
            throw new common_1.ForbiddenException(`KYC Level ${requiredLevel} required. Your current level: ${user.kycLevel}`);
        }
        return true;
    }
};
exports.KycGuard = KycGuard;
exports.KycGuard = KycGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], KycGuard);
//# sourceMappingURL=kyc.guard.js.map
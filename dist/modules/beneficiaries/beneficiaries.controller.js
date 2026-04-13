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
exports.BeneficiariesController = void 0;
const common_1 = require("@nestjs/common");
const beneficiaries_service_1 = require("./beneficiaries.service");
const create_beneficiary_dto_1 = require("./dto/create-beneficiary.dto");
const update_beneficiary_dto_1 = require("./dto/update-beneficiary.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const kyc_guard_1 = require("../../common/guards/kyc.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const kyc_level_decorator_1 = require("../../common/decorators/kyc-level.decorator");
const user_entity_1 = require("../users/entities/user.entity");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
let BeneficiariesController = class BeneficiariesController {
    constructor(beneficiariesService) {
        this.beneficiariesService = beneficiariesService;
    }
    create(user, dto) {
        return this.beneficiariesService.create(user.id, dto);
    }
    findAll(user) {
        return this.beneficiariesService.findAllByUser(user.id);
    }
    findOne(id, user) {
        return this.beneficiariesService.findOne(id, user.id);
    }
    update(id, user, dto) {
        return this.beneficiariesService.update(id, user.id, dto);
    }
    remove(id, user) {
        return this.beneficiariesService.remove(id, user.id);
    }
};
exports.BeneficiariesController = BeneficiariesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, create_beneficiary_dto_1.CreateBeneficiaryDto]),
    __metadata("design:returntype", void 0)
], BeneficiariesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BeneficiariesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BeneficiariesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User,
        update_beneficiary_dto_1.UpdateBeneficiaryDto]),
    __metadata("design:returntype", void 0)
], BeneficiariesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], BeneficiariesController.prototype, "remove", null);
exports.BeneficiariesController = BeneficiariesController = __decorate([
    (0, common_1.Controller)('beneficiaries'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, kyc_guard_1.KycGuard),
    (0, kyc_level_decorator_1.RequiredKycLevel)(kyc_level_enum_1.KycLevel.LEVEL_1),
    __metadata("design:paramtypes", [beneficiaries_service_1.BeneficiariesService])
], BeneficiariesController);
//# sourceMappingURL=beneficiaries.controller.js.map
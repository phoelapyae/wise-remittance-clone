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
exports.TransfersController = void 0;
const common_1 = require("@nestjs/common");
const transfers_service_1 = require("./transfers.service");
const create_transfer_dto_1 = require("./dto/create-transfer.dto");
const calculate_quote_dto_1 = require("./dto/calculate-quote.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const kyc_guard_1 = require("../../common/guards/kyc.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const kyc_level_decorator_1 = require("../../common/decorators/kyc-level.decorator");
const user_entity_1 = require("../users/entities/user.entity");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
let TransfersController = class TransfersController {
    constructor(transfersService) {
        this.transfersService = transfersService;
    }
    calculateQuote(dto) {
        return this.transfersService.calculateQuote(dto);
    }
    createTransfer(user, dto) {
        return this.transfersService.createTransfer(user, dto);
    }
    getDetail(id, user) {
        return this.transfersService.getTransferDetail(id, user.id);
    }
    confirm(id, user) {
        return this.transfersService.confirmTransfer(id, user.id);
    }
    cancel(id, user) {
        return this.transfersService.cancelTransfer(id, user.id);
    }
};
exports.TransfersController = TransfersController;
__decorate([
    (0, common_1.Post)('quote'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [calculate_quote_dto_1.CalculateQuoteDto]),
    __metadata("design:returntype", void 0)
], TransfersController.prototype, "calculateQuote", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(kyc_guard_1.KycGuard),
    (0, kyc_level_decorator_1.RequiredKycLevel)(kyc_level_enum_1.KycLevel.LEVEL_1),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, create_transfer_dto_1.CreateTransferDto]),
    __metadata("design:returntype", void 0)
], TransfersController.prototype, "createTransfer", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(kyc_guard_1.KycGuard),
    (0, kyc_level_decorator_1.RequiredKycLevel)(kyc_level_enum_1.KycLevel.LEVEL_1),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], TransfersController.prototype, "getDetail", null);
__decorate([
    (0, common_1.Post)(':id/confirm'),
    (0, common_1.UseGuards)(kyc_guard_1.KycGuard),
    (0, kyc_level_decorator_1.RequiredKycLevel)(kyc_level_enum_1.KycLevel.LEVEL_1),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], TransfersController.prototype, "confirm", null);
__decorate([
    (0, common_1.Post)(':id/cancel'),
    (0, common_1.UseGuards)(kyc_guard_1.KycGuard),
    (0, kyc_level_decorator_1.RequiredKycLevel)(kyc_level_enum_1.KycLevel.LEVEL_1),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", void 0)
], TransfersController.prototype, "cancel", null);
exports.TransfersController = TransfersController = __decorate([
    (0, common_1.Controller)('transfers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [transfers_service_1.TransfersService])
], TransfersController);
//# sourceMappingURL=transfers.controller.js.map
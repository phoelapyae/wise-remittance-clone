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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const update_transaction_status_dto_1 = require("./dto/update-transaction-status.dto");
const update_transfer_fee_dto_1 = require("./dto/update-transfer-fee.dto");
const create_transfer_fee_dto_1 = require("../currencies/dto/create-transfer-fee.dto");
const list_transactions_dto_1 = require("../transactions/dto/list-transactions.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../users/enums/user-role.enum");
let AdminController = class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }
    getAllTransactions(dto) {
        return this.adminService.getAllTransactions(dto);
    }
    getTransaction(id) {
        return this.adminService.getTransaction(id);
    }
    updateTransactionStatus(id, dto) {
        return this.adminService.updateTransactionStatus(id, dto);
    }
    getAllFees() {
        return this.adminService.getAllFees();
    }
    createFee(dto) {
        return this.adminService.createFee(dto);
    }
    updateFee(id, dto) {
        return this.adminService.updateFee(id, dto);
    }
    getAllUsers(page = 1, limit = 20) {
        return this.adminService.getAllUsers(Number(page), Number(limit));
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('transactions'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_transactions_dto_1.ListTransactionsDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAllTransactions", null);
__decorate([
    (0, common_1.Get)('transactions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getTransaction", null);
__decorate([
    (0, common_1.Put)('transactions/:id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_transaction_status_dto_1.UpdateTransactionStatusDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateTransactionStatus", null);
__decorate([
    (0, common_1.Get)('fees'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAllFees", null);
__decorate([
    (0, common_1.Post)('fees'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_transfer_fee_dto_1.CreateTransferFeeDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createFee", null);
__decorate([
    (0, common_1.Put)('fees/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_transfer_fee_dto_1.UpdateTransferFeeDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateFee", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getAllUsers", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map
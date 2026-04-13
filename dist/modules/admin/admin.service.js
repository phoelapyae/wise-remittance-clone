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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const transfers_service_1 = require("../transfers/transfers.service");
const transactions_service_1 = require("../transactions/transactions.service");
const currencies_service_1 = require("../currencies/currencies.service");
const users_service_1 = require("../users/users.service");
let AdminService = class AdminService {
    constructor(transfersService, transactionsService, currenciesService, usersService) {
        this.transfersService = transfersService;
        this.transactionsService = transactionsService;
        this.currenciesService = currenciesService;
        this.usersService = usersService;
    }
    getAllTransactions(dto) {
        return this.transactionsService.findAllForAdmin(dto);
    }
    getTransaction(id) {
        return this.transactionsService.findByIdForAdmin(id);
    }
    updateTransactionStatus(id, dto) {
        return this.transfersService.advanceStatus(id, dto.status, dto.failureReason);
    }
    getAllFees() {
        return this.currenciesService.findAllFees();
    }
    createFee(dto) {
        return this.currenciesService.createFee(dto);
    }
    updateFee(id, dto) {
        return this.currenciesService.updateFee(id, dto);
    }
    getAllUsers(page, limit) {
        return this.usersService.findAll(page, limit);
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [transfers_service_1.TransfersService,
        transactions_service_1.TransactionsService,
        currencies_service_1.CurrenciesService,
        users_service_1.UsersService])
], AdminService);
//# sourceMappingURL=admin.service.js.map
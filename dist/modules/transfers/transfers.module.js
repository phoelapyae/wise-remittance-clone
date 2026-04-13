"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransfersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const transfers_service_1 = require("./transfers.service");
const transfers_controller_1 = require("./transfers.controller");
const currencies_module_1 = require("../currencies/currencies.module");
const beneficiaries_module_1 = require("../beneficiaries/beneficiaries.module");
const transactions_module_1 = require("../transactions/transactions.module");
const users_module_1 = require("../users/users.module");
let TransfersModule = class TransfersModule {
};
exports.TransfersModule = TransfersModule;
exports.TransfersModule = TransfersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([transaction_entity_1.Transaction]),
            currencies_module_1.CurrenciesModule,
            beneficiaries_module_1.BeneficiariesModule,
            transactions_module_1.TransactionsModule,
            users_module_1.UsersModule,
        ],
        providers: [transfers_service_1.TransfersService],
        controllers: [transfers_controller_1.TransfersController],
        exports: [transfers_service_1.TransfersService],
    })
], TransfersModule);
//# sourceMappingURL=transfers.module.js.map
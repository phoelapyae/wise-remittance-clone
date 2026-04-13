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
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("./entities/transaction.entity");
const transaction_status_enum_1 = require("./enums/transaction-status.enum");
let TransactionsService = class TransactionsService {
    constructor(transactionsRepository) {
        this.transactionsRepository = transactionsRepository;
    }
    async findAllBySender(senderId, dto) {
        const { page = 1, limit = 20, status } = dto;
        const qb = this.transactionsRepository
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.beneficiary', 'beneficiary')
            .leftJoinAndSelect('t.sendCurrency', 'sendCurrency')
            .leftJoinAndSelect('t.receiveCurrency', 'receiveCurrency')
            .where('t.senderId = :senderId', { senderId })
            .orderBy('t.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        if (status !== undefined) {
            qb.andWhere('t.status = :status', { status });
        }
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOneById(id, senderId) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id, senderId },
            relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
        });
        if (!transaction)
            throw new common_1.NotFoundException(`Transaction ${id} not found`);
        return transaction;
    }
    async findByReference(referenceCode, senderId) {
        const transaction = await this.transactionsRepository.findOne({
            where: { referenceCode, senderId },
            relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
        });
        if (!transaction)
            throw new common_1.NotFoundException(`Transaction with reference ${referenceCode} not found`);
        return transaction;
    }
    async findByIdForAdmin(id) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id },
            relations: ['sender', 'beneficiary', 'sendCurrency', 'receiveCurrency'],
        });
        if (!transaction)
            throw new common_1.NotFoundException(`Transaction ${id} not found`);
        return transaction;
    }
    async findAllForAdmin(dto) {
        const { page = 1, limit = 20, status } = dto;
        const qb = this.transactionsRepository
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.sender', 'sender')
            .leftJoinAndSelect('t.beneficiary', 'beneficiary')
            .leftJoinAndSelect('t.sendCurrency', 'sendCurrency')
            .leftJoinAndSelect('t.receiveCurrency', 'receiveCurrency')
            .orderBy('t.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        if (status !== undefined) {
            qb.andWhere('t.status = :status', { status });
        }
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async save(transaction) {
        return this.transactionsRepository.save(transaction);
    }
    async getSumFinishedUsdLast48h(senderId) {
        const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
        const { total } = await this.transactionsRepository
            .createQueryBuilder('t')
            .select('COALESCE(SUM(t.sendAmountUsd), 0)', 'total')
            .where('t.senderId = :senderId', { senderId })
            .andWhere('t.status = :status', { status: transaction_status_enum_1.TransactionStatus.FINISHED })
            .andWhere('t.createdAt >= :since', { since })
            .getRawOne();
        return parseFloat(total);
    }
    async hasFinishedSingleOver10k(senderId) {
        const count = await this.transactionsRepository
            .createQueryBuilder('t')
            .where('t.senderId = :senderId', { senderId })
            .andWhere('t.status = :status', { status: transaction_status_enum_1.TransactionStatus.FINISHED })
            .andWhere('t.sendAmountUsd > :amount', { amount: 10000 })
            .getCount();
        return count > 0;
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map
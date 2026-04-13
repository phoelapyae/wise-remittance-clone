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
exports.TransfersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const currencies_service_1 = require("../currencies/currencies.service");
const beneficiaries_service_1 = require("../beneficiaries/beneficiaries.service");
const transactions_service_1 = require("../transactions/transactions.service");
const users_service_1 = require("../users/users.service");
const transaction_status_enum_1 = require("../transactions/enums/transaction-status.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
let TransfersService = class TransfersService {
    constructor(transactionsRepository, currenciesService, beneficiariesService, transactionsService, usersService) {
        this.transactionsRepository = transactionsRepository;
        this.currenciesService = currenciesService;
        this.beneficiariesService = beneficiariesService;
        this.transactionsService = transactionsService;
        this.usersService = usersService;
    }
    async calculateQuote(dto) {
        const { sendCurrencyCode, receiveCurrencyCode, sendAmount } = dto;
        const [sendCurrency, receiveCurrency] = await Promise.all([
            this.currenciesService.findByCode(sendCurrencyCode),
            this.currenciesService.findByCode(receiveCurrencyCode),
        ]);
        const fee = await this.currenciesService.findFee(sendCurrency.id, receiveCurrency.id);
        const feePercent = fee ? Number(fee.feePercent) : 1.5;
        const fixedFeeUsd = fee ? Number(fee.fixedFeeUsd) : 0;
        const feeAmount = parseFloat(((sendAmount * feePercent) / 100 + fixedFeeUsd).toFixed(2));
        if (feeAmount >= sendAmount) {
            throw new common_1.BadRequestException('Send amount is too small to cover the transfer fee');
        }
        const exchangeRate = parseFloat((Number(sendCurrency.rateToUsd) / Number(receiveCurrency.rateToUsd)).toFixed(6));
        const receiveAmount = parseFloat(((sendAmount - feeAmount) * exchangeRate).toFixed(2));
        const rateValidUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();
        return {
            sendCurrencyCode: sendCurrency.code,
            receiveCurrencyCode: receiveCurrency.code,
            sendAmount,
            feeAmount,
            receiveAmount,
            exchangeRate,
            feePercent,
            fixedFeeUsd,
            rateValidUntil,
        };
    }
    async createTransfer(user, dto) {
        if (!user.kycApproved) {
            throw new common_1.ForbiddenException('KYC not approved. Please complete verification.');
        }
        const beneficiary = await this.beneficiariesService.findOne(dto.beneficiaryId, user.id);
        if (!beneficiary.isActive) {
            throw new common_1.BadRequestException('Beneficiary is not active');
        }
        const quote = await this.calculateQuote({
            sendCurrencyCode: dto.sendCurrencyCode,
            receiveCurrencyCode: dto.receiveCurrencyCode,
            sendAmount: dto.sendAmount,
        });
        const sendCurrency = await this.currenciesService.findByCode(dto.sendCurrencyCode);
        const receiveCurrency = await this.currenciesService.findByCode(dto.receiveCurrencyCode);
        const sendAmountUsd = parseFloat((dto.sendAmount * Number(sendCurrency.rateToUsd)).toFixed(2));
        const referenceCode = this.generateReferenceCode();
        const transaction = this.transactionsRepository.create({
            referenceCode,
            senderId: user.id,
            beneficiaryId: beneficiary.id,
            sendCurrencyId: sendCurrency.id,
            receiveCurrencyId: receiveCurrency.id,
            sendAmount: dto.sendAmount,
            sendAmountUsd,
            receiveAmount: quote.receiveAmount,
            feeAmount: quote.feeAmount,
            exchangeRate: quote.exchangeRate,
            purposeOfTransfer: dto.purposeOfTransfer,
            senderNote: dto.senderNote,
            status: transaction_status_enum_1.TransactionStatus.DRAFT,
        });
        return this.transactionsRepository.save(transaction);
    }
    async confirmTransfer(id, userId) {
        const transaction = await this.findOwnedTransaction(id, userId);
        if (transaction.status !== transaction_status_enum_1.TransactionStatus.DRAFT) {
            throw new common_1.BadRequestException(`Only DRAFT transactions can be confirmed. Current status: ${transaction.status}`);
        }
        transaction.status = transaction_status_enum_1.TransactionStatus.PENDING;
        return this.transactionsRepository.save(transaction);
    }
    async cancelTransfer(id, userId) {
        const transaction = await this.findOwnedTransaction(id, userId);
        const cancellable = [transaction_status_enum_1.TransactionStatus.DRAFT, transaction_status_enum_1.TransactionStatus.PENDING];
        if (!cancellable.includes(transaction.status)) {
            throw new common_1.BadRequestException('Only DRAFT or PENDING transactions can be cancelled');
        }
        transaction.status = transaction_status_enum_1.TransactionStatus.FAILED;
        transaction.failureReason = 'Cancelled by sender';
        return this.transactionsRepository.save(transaction);
    }
    async getTransferDetail(id, userId) {
        return this.findOwnedTransaction(id, userId);
    }
    async advanceStatus(id, newStatus, failureReason) {
        const transaction = await this.transactionsService.findByIdForAdmin(id);
        const allowed = transaction_status_enum_1.ALLOWED_STATUS_TRANSITIONS[transaction.status];
        if (!allowed.includes(newStatus)) {
            throw new common_1.BadRequestException(`Cannot transition from ${transaction.status} to ${newStatus}`);
        }
        transaction.status = newStatus;
        if (newStatus === transaction_status_enum_1.TransactionStatus.FAILED && failureReason) {
            transaction.failureReason = failureReason;
        }
        const saved = await this.transactionsRepository.save(transaction);
        if (newStatus === transaction_status_enum_1.TransactionStatus.FINISHED) {
            this.evaluateKycUpgrade(transaction.senderId).catch((err) => console.error('KYC upgrade evaluation failed:', err));
        }
        return saved;
    }
    async evaluateKycUpgrade(userId) {
        const user = await this.usersService.findById(userId);
        if (!user || user.kycLevel >= kyc_level_enum_1.KycLevel.LEVEL_3)
            return;
        const hasBigSingle = await this.transactionsService.hasFinishedSingleOver10k(userId);
        if (hasBigSingle) {
            user.kycLevel = kyc_level_enum_1.KycLevel.LEVEL_3;
            await this.usersService.save(user);
            return;
        }
        const total48h = await this.transactionsService.getSumFinishedUsdLast48h(userId);
        if (total48h > 10000 && user.kycLevel < kyc_level_enum_1.KycLevel.LEVEL_2) {
            user.kycLevel = kyc_level_enum_1.KycLevel.LEVEL_2;
            await this.usersService.save(user);
        }
    }
    async findOwnedTransaction(id, userId) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id, senderId: userId },
            relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
        });
        if (!transaction)
            throw new common_1.NotFoundException(`Transaction ${id} not found`);
        return transaction;
    }
    generateReferenceCode() {
        const ts = Date.now().toString(36).toUpperCase();
        const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
        return `WR-${ts}-${rand}`;
    }
};
exports.TransfersService = TransfersService;
exports.TransfersService = TransfersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        currencies_service_1.CurrenciesService,
        beneficiaries_service_1.BeneficiariesService,
        transactions_service_1.TransactionsService,
        users_service_1.UsersService])
], TransfersService);
//# sourceMappingURL=transfers.service.js.map
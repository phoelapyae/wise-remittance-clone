"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const common_1 = require("@nestjs/common");
const transfers_service_1 = require("./transfers.service");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const currencies_service_1 = require("../currencies/currencies.service");
const beneficiaries_service_1 = require("../beneficiaries/beneficiaries.service");
const transactions_service_1 = require("../transactions/transactions.service");
const users_service_1 = require("../users/users.service");
const transaction_status_enum_1 = require("../transactions/enums/transaction-status.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const usd = { id: 'curr-usd', code: 'USD', rateToUsd: 1.0, symbol: '$', name: 'US Dollar' };
const vnd = { id: 'curr-vnd', code: 'VND', rateToUsd: 24837.0, symbol: '₫', name: 'Vietnamese Dong' };
const mockFee = { feePercent: 1.5, fixedFeeUsd: 0 };
const mockApprovedUser = {
    id: 'user-001',
    email: 'sender@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.LEVEL_1,
    kycApproved: true,
    isActive: true,
};
const mockBeneficiary = {
    id: 'ben-001',
    userId: 'user-001',
    fullName: 'Jane Doe',
    isActive: true,
};
const mockCurrenciesService = {
    findByCode: jest.fn(),
    findFee: jest.fn(),
};
const mockBeneficiariesService = {
    findOne: jest.fn(),
};
const mockTransactionsService = {
    findByIdForAdmin: jest.fn(),
    hasFinishedSingleOver10k: jest.fn(),
    getSumFinishedUsdLast48h: jest.fn(),
};
const mockUsersService = {
    findById: jest.fn(),
    save: jest.fn(),
};
const mockTransactionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
};
describe('TransfersService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                transfers_service_1.TransfersService,
                { provide: (0, typeorm_1.getRepositoryToken)(transaction_entity_1.Transaction), useValue: mockTransactionRepo },
                { provide: currencies_service_1.CurrenciesService, useValue: mockCurrenciesService },
                { provide: beneficiaries_service_1.BeneficiariesService, useValue: mockBeneficiariesService },
                { provide: transactions_service_1.TransactionsService, useValue: mockTransactionsService },
                { provide: users_service_1.UsersService, useValue: mockUsersService },
            ],
        }).compile();
        service = module.get(transfers_service_1.TransfersService);
        jest.clearAllMocks();
    });
    describe('calculateQuote', () => {
        it('returns correct quote for USD → VND', async () => {
            mockCurrenciesService.findByCode
                .mockResolvedValueOnce(usd)
                .mockResolvedValueOnce(vnd);
            mockCurrenciesService.findFee.mockResolvedValue(mockFee);
            const result = await service.calculateQuote({
                sendCurrencyCode: 'USD',
                receiveCurrencyCode: 'VND',
                sendAmount: 100,
            });
            expect(result.sendAmount).toBe(100);
            expect(result.feeAmount).toBe(1.5);
            expect(result.receiveAmount).toBeGreaterThan(0);
            expect(result.exchangeRate).toBeCloseTo(24837, 0);
            expect(result.rateValidUntil).toBeDefined();
        });
        it('throws BadRequestException when fee exceeds send amount', async () => {
            mockCurrenciesService.findByCode
                .mockResolvedValueOnce(usd)
                .mockResolvedValueOnce(vnd);
            mockCurrenciesService.findFee.mockResolvedValue({ feePercent: 100, fixedFeeUsd: 0 });
            await expect(service.calculateQuote({ sendCurrencyCode: 'USD', receiveCurrencyCode: 'VND', sendAmount: 1 })).rejects.toThrow(common_1.BadRequestException);
        });
        it('uses default 1.5% fee when no fee rule exists', async () => {
            mockCurrenciesService.findByCode
                .mockResolvedValueOnce(usd)
                .mockResolvedValueOnce(vnd);
            mockCurrenciesService.findFee.mockResolvedValue(null);
            const result = await service.calculateQuote({
                sendCurrencyCode: 'USD',
                receiveCurrencyCode: 'VND',
                sendAmount: 200,
            });
            expect(result.feePercent).toBe(1.5);
            expect(result.feeAmount).toBe(3.0);
        });
    });
    describe('createTransfer', () => {
        it('creates a DRAFT transaction for approved KYC user', async () => {
            mockBeneficiariesService.findOne.mockResolvedValue(mockBeneficiary);
            mockCurrenciesService.findByCode
                .mockResolvedValueOnce(usd).mockResolvedValueOnce(vnd)
                .mockResolvedValueOnce(usd).mockResolvedValueOnce(vnd);
            mockCurrenciesService.findFee.mockResolvedValue(mockFee);
            const savedTx = { id: 'tx-001', status: transaction_status_enum_1.TransactionStatus.DRAFT, referenceCode: 'WR-TEST-ABC' };
            mockTransactionRepo.create.mockReturnValue(savedTx);
            mockTransactionRepo.save.mockResolvedValue(savedTx);
            const result = await service.createTransfer(mockApprovedUser, {
                sendCurrencyCode: 'USD',
                receiveCurrencyCode: 'VND',
                sendAmount: 100,
                beneficiaryId: 'ben-001',
                purposeOfTransfer: 'Family support',
            });
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.DRAFT);
            expect(mockTransactionRepo.save).toHaveBeenCalled();
        });
        it('throws ForbiddenException for unapproved KYC user', async () => {
            await expect(service.createTransfer({ ...mockApprovedUser, kycApproved: false }, {
                sendCurrencyCode: 'USD',
                receiveCurrencyCode: 'VND',
                sendAmount: 100,
                beneficiaryId: 'ben-001',
                purposeOfTransfer: 'Test',
            })).rejects.toThrow(common_1.ForbiddenException);
        });
    });
    describe('confirmTransfer', () => {
        it('advances DRAFT → PENDING', async () => {
            const draftTx = { id: 'tx-001', senderId: 'user-001', status: transaction_status_enum_1.TransactionStatus.DRAFT };
            mockTransactionRepo.findOne.mockResolvedValue(draftTx);
            mockTransactionRepo.save.mockResolvedValue({ ...draftTx, status: transaction_status_enum_1.TransactionStatus.PENDING });
            const result = await service.confirmTransfer('tx-001', 'user-001');
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.PENDING);
        });
        it('throws BadRequestException when transaction is not DRAFT', async () => {
            mockTransactionRepo.findOne.mockResolvedValue({ id: 'tx-001', senderId: 'user-001', status: transaction_status_enum_1.TransactionStatus.PENDING });
            await expect(service.confirmTransfer('tx-001', 'user-001')).rejects.toThrow(common_1.BadRequestException);
        });
        it('throws NotFoundException for wrong owner', async () => {
            mockTransactionRepo.findOne.mockResolvedValue(null);
            await expect(service.confirmTransfer('tx-001', 'other-user')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('advanceStatus', () => {
        it('advances PENDING → PROCESSING', async () => {
            const tx = { id: 'tx-001', senderId: 'user-001', status: transaction_status_enum_1.TransactionStatus.PENDING };
            mockTransactionsService.findByIdForAdmin.mockResolvedValue(tx);
            mockTransactionRepo.save.mockResolvedValue({ ...tx, status: transaction_status_enum_1.TransactionStatus.PROCESSING });
            const result = await service.advanceStatus('tx-001', transaction_status_enum_1.TransactionStatus.PROCESSING);
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.PROCESSING);
        });
        it('throws BadRequestException for invalid transition (FINISHED → PENDING)', async () => {
            mockTransactionsService.findByIdForAdmin.mockResolvedValue({
                id: 'tx-001',
                status: transaction_status_enum_1.TransactionStatus.FINISHED,
            });
            await expect(service.advanceStatus('tx-001', transaction_status_enum_1.TransactionStatus.PENDING)).rejects.toThrow(common_1.BadRequestException);
        });
    });
});
//# sourceMappingURL=transfers.service.spec.js.map
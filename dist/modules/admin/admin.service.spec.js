"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const admin_service_1 = require("./admin.service");
const transfers_service_1 = require("../transfers/transfers.service");
const transactions_service_1 = require("../transactions/transactions.service");
const currencies_service_1 = require("../currencies/currencies.service");
const users_service_1 = require("../users/users.service");
const transaction_status_enum_1 = require("../transactions/enums/transaction-status.enum");
const mockTransfersService = {
    advanceStatus: jest.fn(),
};
const mockTransactionsService = {
    findAllForAdmin: jest.fn(),
    findByIdForAdmin: jest.fn(),
};
const mockCurrenciesService = {
    findAllFees: jest.fn(),
    createFee: jest.fn(),
    updateFee: jest.fn(),
};
const mockUsersService = {
    findAll: jest.fn(),
};
describe('AdminService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                admin_service_1.AdminService,
                { provide: transfers_service_1.TransfersService, useValue: mockTransfersService },
                { provide: transactions_service_1.TransactionsService, useValue: mockTransactionsService },
                { provide: currencies_service_1.CurrenciesService, useValue: mockCurrenciesService },
                { provide: users_service_1.UsersService, useValue: mockUsersService },
            ],
        }).compile();
        service = module.get(admin_service_1.AdminService);
        jest.clearAllMocks();
    });
    describe('getAllTransactions', () => {
        it('delegates to transactionsService.findAllForAdmin', async () => {
            const expected = { data: [], total: 0, page: 1, limit: 20 };
            mockTransactionsService.findAllForAdmin.mockResolvedValue(expected);
            const result = await service.getAllTransactions({ page: 1, limit: 20 });
            expect(mockTransactionsService.findAllForAdmin).toHaveBeenCalledWith({ page: 1, limit: 20 });
            expect(result).toEqual(expected);
        });
    });
    describe('getTransaction', () => {
        it('delegates to transactionsService.findByIdForAdmin', async () => {
            const mockTx = { id: 'tx-001' };
            mockTransactionsService.findByIdForAdmin.mockResolvedValue(mockTx);
            const result = await service.getTransaction('tx-001');
            expect(mockTransactionsService.findByIdForAdmin).toHaveBeenCalledWith('tx-001');
            expect(result).toEqual(mockTx);
        });
    });
    describe('updateTransactionStatus', () => {
        it('delegates to transfersService.advanceStatus with status and reason', async () => {
            const mockTx = { id: 'tx-001', status: transaction_status_enum_1.TransactionStatus.PROCESSING };
            mockTransfersService.advanceStatus.mockResolvedValue(mockTx);
            const result = await service.updateTransactionStatus('tx-001', {
                status: transaction_status_enum_1.TransactionStatus.PROCESSING,
                failureReason: undefined,
            });
            expect(mockTransfersService.advanceStatus).toHaveBeenCalledWith('tx-001', transaction_status_enum_1.TransactionStatus.PROCESSING, undefined);
            expect(result).toEqual(mockTx);
        });
        it('passes failure reason when failing a transaction', async () => {
            mockTransfersService.advanceStatus.mockResolvedValue({});
            await service.updateTransactionStatus('tx-001', {
                status: transaction_status_enum_1.TransactionStatus.FAILED,
                failureReason: 'Compliance check failed',
            });
            expect(mockTransfersService.advanceStatus).toHaveBeenCalledWith('tx-001', transaction_status_enum_1.TransactionStatus.FAILED, 'Compliance check failed');
        });
    });
    describe('getAllFees', () => {
        it('delegates to currenciesService.findAllFees', async () => {
            mockCurrenciesService.findAllFees.mockResolvedValue([]);
            const result = await service.getAllFees();
            expect(mockCurrenciesService.findAllFees).toHaveBeenCalled();
            expect(result).toEqual([]);
        });
    });
    describe('createFee', () => {
        it('delegates to currenciesService.createFee', async () => {
            const dto = { fromCurrencyCode: 'USD', toCurrencyCode: 'VND', feePercent: 1.5, fixedFeeUsd: 0 };
            const mockFee = { id: 'fee-001', ...dto };
            mockCurrenciesService.createFee.mockResolvedValue(mockFee);
            const result = await service.createFee(dto);
            expect(mockCurrenciesService.createFee).toHaveBeenCalledWith(dto);
            expect(result).toEqual(mockFee);
        });
    });
    describe('updateFee', () => {
        it('delegates to currenciesService.updateFee', async () => {
            const mockFee = { id: 'fee-001', feePercent: 2.0 };
            mockCurrenciesService.updateFee.mockResolvedValue(mockFee);
            const result = await service.updateFee('fee-001', { feePercent: 2.0 });
            expect(mockCurrenciesService.updateFee).toHaveBeenCalledWith('fee-001', { feePercent: 2.0 });
            expect(result).toEqual(mockFee);
        });
    });
    describe('getAllUsers', () => {
        it('delegates to usersService.findAll with page and limit', async () => {
            const expected = { data: [], total: 0 };
            mockUsersService.findAll.mockResolvedValue(expected);
            const result = await service.getAllUsers(2, 10);
            expect(mockUsersService.findAll).toHaveBeenCalledWith(2, 10);
            expect(result).toEqual(expected);
        });
    });
});
//# sourceMappingURL=admin.service.spec.js.map
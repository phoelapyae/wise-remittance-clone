"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
const transaction_status_enum_1 = require("../transactions/enums/transaction-status.enum");
const mockTransaction = {
    id: 'tx-001',
    referenceCode: 'WR-ABC-XYZ',
    senderId: 'user-001',
    status: transaction_status_enum_1.TransactionStatus.PENDING,
    sendAmount: 500,
};
const mockFee = {
    id: 'fee-001',
    fromCurrencyId: 'curr-usd',
    toCurrencyId: 'curr-vnd',
    feePercent: 1.5,
    fixedFeeUsd: 0,
    isActive: true,
};
const mockUser = {
    id: 'user-001',
    email: 'sender@example.com',
};
const mockService = {
    getAllTransactions: jest.fn(),
    getTransaction: jest.fn(),
    updateTransactionStatus: jest.fn(),
    getAllFees: jest.fn(),
    createFee: jest.fn(),
    updateFee: jest.fn(),
    getAllUsers: jest.fn(),
};
describe('AdminController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [admin_controller_1.AdminController],
            providers: [{ provide: admin_service_1.AdminService, useValue: mockService }],
        }).compile();
        controller = module.get(admin_controller_1.AdminController);
        jest.clearAllMocks();
    });
    describe('getAllTransactions', () => {
        it('returns paginated transactions for admin', async () => {
            const paginated = { data: [mockTransaction], total: 1, page: 1, limit: 20 };
            mockService.getAllTransactions.mockResolvedValue(paginated);
            const result = await controller.getAllTransactions({ page: 1, limit: 20 });
            expect(mockService.getAllTransactions).toHaveBeenCalledWith({ page: 1, limit: 20 });
            expect(result.total).toBe(1);
        });
        it('filters by status when provided', async () => {
            mockService.getAllTransactions.mockResolvedValue({ data: [], total: 0, page: 1, limit: 20 });
            await controller.getAllTransactions({ page: 1, limit: 20, status: transaction_status_enum_1.TransactionStatus.PENDING });
            expect(mockService.getAllTransactions).toHaveBeenCalledWith(expect.objectContaining({ status: transaction_status_enum_1.TransactionStatus.PENDING }));
        });
    });
    describe('getTransaction', () => {
        it('returns single transaction by id', async () => {
            mockService.getTransaction.mockResolvedValue(mockTransaction);
            const result = await controller.getTransaction('tx-001');
            expect(mockService.getTransaction).toHaveBeenCalledWith('tx-001');
            expect(result).toEqual(mockTransaction);
        });
    });
    describe('updateTransactionStatus', () => {
        it('advances transaction to PROCESSING status', async () => {
            const updated = { ...mockTransaction, status: transaction_status_enum_1.TransactionStatus.PROCESSING };
            mockService.updateTransactionStatus.mockResolvedValue(updated);
            const result = await controller.updateTransactionStatus('tx-001', {
                status: transaction_status_enum_1.TransactionStatus.PROCESSING,
            });
            expect(mockService.updateTransactionStatus).toHaveBeenCalledWith('tx-001', {
                status: transaction_status_enum_1.TransactionStatus.PROCESSING,
            });
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.PROCESSING);
        });
        it('sets transaction to FAILED with failure reason', async () => {
            const failed = { ...mockTransaction, status: transaction_status_enum_1.TransactionStatus.FAILED, failureReason: 'Fraud' };
            mockService.updateTransactionStatus.mockResolvedValue(failed);
            const result = await controller.updateTransactionStatus('tx-001', {
                status: transaction_status_enum_1.TransactionStatus.FAILED,
                failureReason: 'Fraud',
            });
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.FAILED);
            expect(result.failureReason).toBe('Fraud');
        });
    });
    describe('getAllFees', () => {
        it('returns all fee rules', async () => {
            mockService.getAllFees.mockResolvedValue([mockFee]);
            const result = await controller.getAllFees();
            expect(result).toHaveLength(1);
            expect(mockService.getAllFees).toHaveBeenCalled();
        });
    });
    describe('createFee', () => {
        it('creates a new fee rule', async () => {
            mockService.createFee.mockResolvedValue(mockFee);
            const dto = {
                fromCurrencyCode: 'USD',
                toCurrencyCode: 'VND',
                feePercent: 1.5,
                fixedFeeUsd: 0,
            };
            const result = await controller.createFee(dto);
            expect(mockService.createFee).toHaveBeenCalledWith(dto);
            expect(result).toEqual(mockFee);
        });
    });
    describe('updateFee', () => {
        it('updates fee percent and returns updated rule', async () => {
            const updated = { ...mockFee, feePercent: 2.0 };
            mockService.updateFee.mockResolvedValue(updated);
            const result = await controller.updateFee('fee-001', { feePercent: 2.0 });
            expect(mockService.updateFee).toHaveBeenCalledWith('fee-001', { feePercent: 2.0 });
            expect(result.feePercent).toBe(2.0);
        });
    });
    describe('getAllUsers', () => {
        it('returns paginated user list', async () => {
            mockService.getAllUsers.mockResolvedValue({ data: [mockUser], total: 1 });
            const result = await controller.getAllUsers(1, 20);
            expect(mockService.getAllUsers).toHaveBeenCalledWith(1, 20);
            expect(result.total).toBe(1);
        });
        it('uses default page=1 and limit=20', async () => {
            mockService.getAllUsers.mockResolvedValue({ data: [], total: 0 });
            await controller.getAllUsers(undefined, undefined);
            expect(mockService.getAllUsers).toHaveBeenCalledWith(1, 20);
        });
    });
});
//# sourceMappingURL=admin.controller.spec.js.map
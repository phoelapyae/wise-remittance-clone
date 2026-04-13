"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const transactions_controller_1 = require("./transactions.controller");
const transactions_service_1 = require("./transactions.service");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const transaction_status_enum_1 = require("./enums/transaction-status.enum");
const mockUser = {
    id: 'user-001',
    email: 'alice@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.LEVEL_1,
    kycApproved: true,
};
const mockTransaction = {
    id: 'tx-001',
    referenceCode: 'WR-ABC-XYZ',
    senderId: 'user-001',
    status: transaction_status_enum_1.TransactionStatus.FINISHED,
    sendAmount: 500,
    receiveAmount: 12228975,
};
const mockService = {
    findAllBySender: jest.fn(),
    findOneById: jest.fn(),
    findByReference: jest.fn(),
};
describe('TransactionsController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [transactions_controller_1.TransactionsController],
            providers: [{ provide: transactions_service_1.TransactionsService, useValue: mockService }],
        }).compile();
        controller = module.get(transactions_controller_1.TransactionsController);
        jest.clearAllMocks();
    });
    describe('findAll', () => {
        it('returns paginated transactions for current user', async () => {
            const paginated = { data: [mockTransaction], total: 1, page: 1, limit: 20 };
            mockService.findAllBySender.mockResolvedValue(paginated);
            const result = await controller.findAll(mockUser, { page: 1, limit: 20 });
            expect(mockService.findAllBySender).toHaveBeenCalledWith('user-001', { page: 1, limit: 20 });
            expect(result.total).toBe(1);
            expect(result.data).toHaveLength(1);
        });
        it('passes status filter when provided', async () => {
            const paginated = { data: [mockTransaction], total: 1, page: 1, limit: 20 };
            mockService.findAllBySender.mockResolvedValue(paginated);
            await controller.findAll(mockUser, {
                page: 1,
                limit: 20,
                status: transaction_status_enum_1.TransactionStatus.FINISHED,
            });
            expect(mockService.findAllBySender).toHaveBeenCalledWith('user-001', expect.objectContaining({ status: transaction_status_enum_1.TransactionStatus.FINISHED }));
        });
    });
    describe('findOne', () => {
        it('returns transaction by id scoped to current user', async () => {
            mockService.findOneById.mockResolvedValue(mockTransaction);
            const result = await controller.findOne('tx-001', mockUser);
            expect(mockService.findOneById).toHaveBeenCalledWith('tx-001', 'user-001');
            expect(result).toEqual(mockTransaction);
        });
    });
    describe('findByReference', () => {
        it('returns transaction by reference code scoped to current user', async () => {
            mockService.findByReference.mockResolvedValue(mockTransaction);
            const result = await controller.findByReference('WR-ABC-XYZ', mockUser);
            expect(mockService.findByReference).toHaveBeenCalledWith('WR-ABC-XYZ', 'user-001');
            expect(result.referenceCode).toBe('WR-ABC-XYZ');
        });
    });
});
//# sourceMappingURL=transactions.controller.spec.js.map
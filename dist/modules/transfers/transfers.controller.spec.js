"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const transfers_controller_1 = require("./transfers.controller");
const transfers_service_1 = require("./transfers.service");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const transaction_status_enum_1 = require("../transactions/enums/transaction-status.enum");
const mockUser = {
    id: 'user-001',
    email: 'alice@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.LEVEL_1,
    kycApproved: true,
};
const mockQuote = {
    sendCurrencyCode: 'USD',
    receiveCurrencyCode: 'VND',
    sendAmount: 500,
    feeAmount: 7.5,
    receiveAmount: 12228975,
    exchangeRate: 24837,
    feePercent: 1.5,
    fixedFeeUsd: 0,
    rateValidUntil: '2026-04-13T10:30:00Z',
};
const mockTransaction = {
    id: 'tx-001',
    referenceCode: 'WR-ABC-XYZ',
    senderId: 'user-001',
    status: transaction_status_enum_1.TransactionStatus.DRAFT,
};
const mockService = {
    calculateQuote: jest.fn(),
    createTransfer: jest.fn(),
    getTransferDetail: jest.fn(),
    confirmTransfer: jest.fn(),
    cancelTransfer: jest.fn(),
};
describe('TransfersController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [transfers_controller_1.TransfersController],
            providers: [{ provide: transfers_service_1.TransfersService, useValue: mockService }],
        }).compile();
        controller = module.get(transfers_controller_1.TransfersController);
        jest.clearAllMocks();
    });
    describe('calculateQuote', () => {
        it('returns quote with fee and receive amount', async () => {
            mockService.calculateQuote.mockResolvedValue(mockQuote);
            const dto = { sendCurrencyCode: 'USD', receiveCurrencyCode: 'VND', sendAmount: 500 };
            const result = await controller.calculateQuote(dto);
            expect(mockService.calculateQuote).toHaveBeenCalledWith(dto);
            expect(result).toEqual(mockQuote);
        });
    });
    describe('createTransfer', () => {
        it('creates a DRAFT transfer for the current user', async () => {
            mockService.createTransfer.mockResolvedValue(mockTransaction);
            const dto = {
                sendCurrencyCode: 'USD',
                receiveCurrencyCode: 'VND',
                sendAmount: 500,
                beneficiaryId: 'ben-001',
                purposeOfTransfer: 'Family support',
            };
            const result = await controller.createTransfer(mockUser, dto);
            expect(mockService.createTransfer).toHaveBeenCalledWith(mockUser, dto);
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.DRAFT);
        });
    });
    describe('getDetail', () => {
        it('returns transfer detail for current user', async () => {
            mockService.getTransferDetail.mockResolvedValue(mockTransaction);
            const result = await controller.getDetail('tx-001', mockUser);
            expect(mockService.getTransferDetail).toHaveBeenCalledWith('tx-001', 'user-001');
            expect(result).toEqual(mockTransaction);
        });
    });
    describe('confirm', () => {
        it('confirms transfer and moves to PENDING', async () => {
            const confirmed = { ...mockTransaction, status: transaction_status_enum_1.TransactionStatus.PENDING };
            mockService.confirmTransfer.mockResolvedValue(confirmed);
            const result = await controller.confirm('tx-001', mockUser);
            expect(mockService.confirmTransfer).toHaveBeenCalledWith('tx-001', 'user-001');
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.PENDING);
        });
    });
    describe('cancel', () => {
        it('cancels transfer and sets status to FAILED', async () => {
            const cancelled = { ...mockTransaction, status: transaction_status_enum_1.TransactionStatus.FAILED, failureReason: 'Cancelled by sender' };
            mockService.cancelTransfer.mockResolvedValue(cancelled);
            const result = await controller.cancel('tx-001', mockUser);
            expect(mockService.cancelTransfer).toHaveBeenCalledWith('tx-001', 'user-001');
            expect(result.status).toBe(transaction_status_enum_1.TransactionStatus.FAILED);
        });
    });
});
//# sourceMappingURL=transfers.controller.spec.js.map
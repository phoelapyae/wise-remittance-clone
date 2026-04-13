import { Test, TestingModule } from '@nestjs/testing';
import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';
import { UserRole } from '../users/enums/user-role.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { TransactionStatus } from '../transactions/enums/transaction-status.enum';

const mockUser = {
  id: 'user-001',
  email: 'alice@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.LEVEL_1,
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
  status: TransactionStatus.DRAFT,
};

const mockService = {
  calculateQuote: jest.fn(),
  createTransfer: jest.fn(),
  getTransferDetail: jest.fn(),
  confirmTransfer: jest.fn(),
  cancelTransfer: jest.fn(),
};

describe('TransfersController', () => {
  let controller: TransfersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransfersController],
      providers: [{ provide: TransfersService, useValue: mockService }],
    }).compile();

    controller = module.get<TransfersController>(TransfersController);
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
      const result = await controller.createTransfer(mockUser as any, dto);

      expect(mockService.createTransfer).toHaveBeenCalledWith(mockUser, dto);
      expect(result.status).toBe(TransactionStatus.DRAFT);
    });
  });

  describe('getDetail', () => {
    it('returns transfer detail for current user', async () => {
      mockService.getTransferDetail.mockResolvedValue(mockTransaction);

      const result = await controller.getDetail('tx-001', mockUser as any);

      expect(mockService.getTransferDetail).toHaveBeenCalledWith('tx-001', 'user-001');
      expect(result).toEqual(mockTransaction);
    });
  });

  describe('confirm', () => {
    it('confirms transfer and moves to PENDING', async () => {
      const confirmed = { ...mockTransaction, status: TransactionStatus.PENDING };
      mockService.confirmTransfer.mockResolvedValue(confirmed);

      const result = await controller.confirm('tx-001', mockUser as any);

      expect(mockService.confirmTransfer).toHaveBeenCalledWith('tx-001', 'user-001');
      expect(result.status).toBe(TransactionStatus.PENDING);
    });
  });

  describe('cancel', () => {
    it('cancels transfer and sets status to FAILED', async () => {
      const cancelled = { ...mockTransaction, status: TransactionStatus.FAILED, failureReason: 'Cancelled by sender' };
      mockService.cancelTransfer.mockResolvedValue(cancelled);

      const result = await controller.cancel('tx-001', mockUser as any);

      expect(mockService.cancelTransfer).toHaveBeenCalledWith('tx-001', 'user-001');
      expect(result.status).toBe(TransactionStatus.FAILED);
    });
  });
});

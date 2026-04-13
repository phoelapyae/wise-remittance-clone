import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { UserRole } from '../users/enums/user-role.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { TransactionStatus } from './enums/transaction-status.enum';

const mockUser = {
  id: 'user-001',
  email: 'alice@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.LEVEL_1,
  kycApproved: true,
};

const mockTransaction = {
  id: 'tx-001',
  referenceCode: 'WR-ABC-XYZ',
  senderId: 'user-001',
  status: TransactionStatus.FINISHED,
  sendAmount: 500,
  receiveAmount: 12228975,
};

const mockService = {
  findAllBySender: jest.fn(),
  findOneById: jest.fn(),
  findByReference: jest.fn(),
};

describe('TransactionsController', () => {
  let controller: TransactionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [{ provide: TransactionsService, useValue: mockService }],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns paginated transactions for current user', async () => {
      const paginated = { data: [mockTransaction], total: 1, page: 1, limit: 20 };
      mockService.findAllBySender.mockResolvedValue(paginated);

      const result = await controller.findAll(mockUser as any, { page: 1, limit: 20 });

      expect(mockService.findAllBySender).toHaveBeenCalledWith('user-001', { page: 1, limit: 20 });
      expect(result.total).toBe(1);
      expect(result.data).toHaveLength(1);
    });

    it('passes status filter when provided', async () => {
      const paginated = { data: [mockTransaction], total: 1, page: 1, limit: 20 };
      mockService.findAllBySender.mockResolvedValue(paginated);

      await controller.findAll(mockUser as any, {
        page: 1,
        limit: 20,
        status: TransactionStatus.FINISHED,
      });

      expect(mockService.findAllBySender).toHaveBeenCalledWith(
        'user-001',
        expect.objectContaining({ status: TransactionStatus.FINISHED }),
      );
    });
  });

  describe('findOne', () => {
    it('returns transaction by id scoped to current user', async () => {
      mockService.findOneById.mockResolvedValue(mockTransaction);

      const result = await controller.findOne('tx-001', mockUser as any);

      expect(mockService.findOneById).toHaveBeenCalledWith('tx-001', 'user-001');
      expect(result).toEqual(mockTransaction);
    });
  });

  describe('findByReference', () => {
    it('returns transaction by reference code scoped to current user', async () => {
      mockService.findByReference.mockResolvedValue(mockTransaction);

      const result = await controller.findByReference('WR-ABC-XYZ', mockUser as any);

      expect(mockService.findByReference).toHaveBeenCalledWith('WR-ABC-XYZ', 'user-001');
      expect(result.referenceCode).toBe('WR-ABC-XYZ');
    });
  });
});

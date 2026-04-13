import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { TransfersService } from '../transfers/transfers.service';
import { TransactionsService } from '../transactions/transactions.service';
import { CurrenciesService } from '../currencies/currencies.service';
import { UsersService } from '../users/users.service';
import { TransactionStatus } from '../transactions/enums/transaction-status.enum';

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
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: TransfersService, useValue: mockTransfersService },
        { provide: TransactionsService, useValue: mockTransactionsService },
        { provide: CurrenciesService, useValue: mockCurrenciesService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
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
      const mockTx = { id: 'tx-001', status: TransactionStatus.PROCESSING };
      mockTransfersService.advanceStatus.mockResolvedValue(mockTx);

      const result = await service.updateTransactionStatus('tx-001', {
        status: TransactionStatus.PROCESSING,
        failureReason: undefined,
      });

      expect(mockTransfersService.advanceStatus).toHaveBeenCalledWith(
        'tx-001',
        TransactionStatus.PROCESSING,
        undefined,
      );
      expect(result).toEqual(mockTx);
    });

    it('passes failure reason when failing a transaction', async () => {
      mockTransfersService.advanceStatus.mockResolvedValue({});

      await service.updateTransactionStatus('tx-001', {
        status: TransactionStatus.FAILED,
        failureReason: 'Compliance check failed',
      });

      expect(mockTransfersService.advanceStatus).toHaveBeenCalledWith(
        'tx-001',
        TransactionStatus.FAILED,
        'Compliance check failed',
      );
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

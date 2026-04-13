import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { Transaction } from '../transactions/entities/transaction.entity';
import { CurrenciesService } from '../currencies/currencies.service';
import { BeneficiariesService } from '../beneficiaries/beneficiaries.service';
import { TransactionsService } from '../transactions/transactions.service';
import { UsersService } from '../users/users.service';
import { TransactionStatus } from '../transactions/enums/transaction-status.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { UserRole } from '../users/enums/user-role.enum';

const usd = { id: 'curr-usd', code: 'USD', rateToUsd: 1.0, symbol: '$', name: 'US Dollar' };
const vnd = { id: 'curr-vnd', code: 'VND', rateToUsd: 24837.0, symbol: '₫', name: 'Vietnamese Dong' };
const mockFee = { feePercent: 1.5, fixedFeeUsd: 0 };

const mockApprovedUser = {
  id: 'user-001',
  email: 'sender@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.LEVEL_1,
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
  let service: TransfersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransfersService,
        { provide: getRepositoryToken(Transaction), useValue: mockTransactionRepo },
        { provide: CurrenciesService, useValue: mockCurrenciesService },
        { provide: BeneficiariesService, useValue: mockBeneficiariesService },
        { provide: TransactionsService, useValue: mockTransactionsService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    service = module.get<TransfersService>(TransfersService);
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

      await expect(
        service.calculateQuote({ sendCurrencyCode: 'USD', receiveCurrencyCode: 'VND', sendAmount: 1 }),
      ).rejects.toThrow(BadRequestException);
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

      const savedTx = { id: 'tx-001', status: TransactionStatus.DRAFT, referenceCode: 'WR-TEST-ABC' };
      mockTransactionRepo.create.mockReturnValue(savedTx);
      mockTransactionRepo.save.mockResolvedValue(savedTx);

      const result = await service.createTransfer(mockApprovedUser as any, {
        sendCurrencyCode: 'USD',
        receiveCurrencyCode: 'VND',
        sendAmount: 100,
        beneficiaryId: 'ben-001',
        purposeOfTransfer: 'Family support',
      });

      expect(result.status).toBe(TransactionStatus.DRAFT);
      expect(mockTransactionRepo.save).toHaveBeenCalled();
    });

    it('throws ForbiddenException for unapproved KYC user', async () => {
      await expect(
        service.createTransfer({ ...mockApprovedUser, kycApproved: false } as any, {
          sendCurrencyCode: 'USD',
          receiveCurrencyCode: 'VND',
          sendAmount: 100,
          beneficiaryId: 'ben-001',
          purposeOfTransfer: 'Test',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('confirmTransfer', () => {
    it('advances DRAFT → PENDING', async () => {
      const draftTx = { id: 'tx-001', senderId: 'user-001', status: TransactionStatus.DRAFT };
      mockTransactionRepo.findOne.mockResolvedValue(draftTx);
      mockTransactionRepo.save.mockResolvedValue({ ...draftTx, status: TransactionStatus.PENDING });

      const result = await service.confirmTransfer('tx-001', 'user-001');

      expect(result.status).toBe(TransactionStatus.PENDING);
    });

    it('throws BadRequestException when transaction is not DRAFT', async () => {
      mockTransactionRepo.findOne.mockResolvedValue({ id: 'tx-001', senderId: 'user-001', status: TransactionStatus.PENDING });

      await expect(service.confirmTransfer('tx-001', 'user-001')).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException for wrong owner', async () => {
      mockTransactionRepo.findOne.mockResolvedValue(null);

      await expect(service.confirmTransfer('tx-001', 'other-user')).rejects.toThrow(NotFoundException);
    });
  });

  describe('advanceStatus', () => {
    it('advances PENDING → PROCESSING', async () => {
      const tx = { id: 'tx-001', senderId: 'user-001', status: TransactionStatus.PENDING };
      mockTransactionsService.findByIdForAdmin.mockResolvedValue(tx);
      mockTransactionRepo.save.mockResolvedValue({ ...tx, status: TransactionStatus.PROCESSING });

      const result = await service.advanceStatus('tx-001', TransactionStatus.PROCESSING);

      expect(result.status).toBe(TransactionStatus.PROCESSING);
    });

    it('throws BadRequestException for invalid transition (FINISHED → PENDING)', async () => {
      mockTransactionsService.findByIdForAdmin.mockResolvedValue({
        id: 'tx-001',
        status: TransactionStatus.FINISHED,
      });

      await expect(service.advanceStatus('tx-001', TransactionStatus.PENDING)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});

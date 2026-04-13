import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { KycService } from './kyc.service';
import { User } from '../users/entities/user.entity';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { UserRole } from '../users/enums/user-role.enum';

const mockUser: Partial<User> = {
  id: 'user-001',
  email: 'test@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.UNVERIFIED,
  kycApproved: false,
  kycRejectionReason: null,
  idDocumentType: null,
  idDocumentNumber: null,
};

const mockUsersRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
  createQueryBuilder: jest.fn(),
};

describe('KycService', () => {
  let service: KycService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KycService,
        { provide: getRepositoryToken(User), useValue: mockUsersRepository },
      ],
    }).compile();

    service = module.get<KycService>(KycService);
    jest.clearAllMocks();
  });

  describe('submitKyc', () => {
    it('saves document info for unverified user', async () => {
      mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
      mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));

      const result = await service.submitKyc('user-001', {
        idDocumentType: 'PASSPORT',
        idDocumentNumber: 'A12345678',
      });

      expect(result.idDocumentType).toBe('PASSPORT');
      expect(result.idDocumentNumber).toBe('A12345678');
      expect(result.kycRejectionReason).toBeNull();
    });

    it('throws BadRequestException when KYC already approved', async () => {
      mockUsersRepository.findOne.mockResolvedValue({ ...mockUser, kycApproved: true });

      await expect(
        service.submitKyc('user-001', { idDocumentType: 'PASSPORT', idDocumentNumber: 'X' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('approveKyc', () => {
    it('sets kycApproved=true and kycLevel=LEVEL_1', async () => {
      mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
      mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));

      const result = await service.approveKyc('user-001');

      expect(result.kycApproved).toBe(true);
      expect(result.kycLevel).toBe(KycLevel.LEVEL_1);
    });

    it('throws BadRequestException when already approved', async () => {
      mockUsersRepository.findOne.mockResolvedValue({ ...mockUser, kycApproved: true });

      await expect(service.approveKyc('user-001')).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException for unknown user', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.approveKyc('unknown')).rejects.toThrow(NotFoundException);
    });
  });

  describe('rejectKyc', () => {
    it('sets rejection reason and keeps kycApproved=false', async () => {
      mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
      mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));

      const result = await service.rejectKyc('user-001', { reason: 'Document unclear' });

      expect(result.kycApproved).toBe(false);
      expect(result.kycRejectionReason).toBe('Document unclear');
    });
  });
});

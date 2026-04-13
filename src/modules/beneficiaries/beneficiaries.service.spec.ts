import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { BeneficiariesService } from './beneficiaries.service';
import { Beneficiary } from './entities/beneficiary.entity';

const mockBeneficiary: Partial<Beneficiary> = {
  id: 'ben-001',
  userId: 'user-001',
  fullName: 'Bob Johnson',
  country: 'VN',
  bankName: 'Vietcombank',
  accountNumber: '0071001234567',
  swiftCode: 'BFTVVNVX',
  isActive: true,
};

const mockRepo = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
};

describe('BeneficiariesService', () => {
  let service: BeneficiariesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BeneficiariesService,
        { provide: getRepositoryToken(Beneficiary), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<BeneficiariesService>(BeneficiariesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('creates and saves a beneficiary for the given user', async () => {
      mockRepo.create.mockReturnValue(mockBeneficiary);
      mockRepo.save.mockResolvedValue(mockBeneficiary);

      const result = await service.create('user-001', {
        fullName: 'Bob Johnson',
        country: 'VN',
        bankName: 'Vietcombank',
        accountNumber: '0071001234567',
      });

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-001', fullName: 'Bob Johnson' }),
      );
      expect(result).toEqual(mockBeneficiary);
    });
  });

  describe('findAllByUser', () => {
    it('returns active beneficiaries for user', async () => {
      mockRepo.find.mockResolvedValue([mockBeneficiary]);
      const result = await service.findAllByUser('user-001');
      expect(result).toHaveLength(1);
      expect(mockRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-001', isActive: true } }),
      );
    });

    it('returns empty array when user has no beneficiaries', async () => {
      mockRepo.find.mockResolvedValue([]);
      const result = await service.findAllByUser('user-999');
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('returns beneficiary when owner matches', async () => {
      mockRepo.findOne.mockResolvedValue(mockBeneficiary);
      const result = await service.findOne('ben-001', 'user-001');
      expect(result).toEqual(mockBeneficiary);
    });

    it('throws NotFoundException when beneficiary does not exist', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('missing', 'user-001')).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when userId does not match', async () => {
      mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary, userId: 'user-001' });
      await expect(service.findOne('ben-001', 'user-999')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('update', () => {
    it('merges changes and saves', async () => {
      mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary });
      mockRepo.save.mockImplementation((b) => Promise.resolve(b));

      const result = await service.update('ben-001', 'user-001', { fullName: 'Robert Johnson' });

      expect(result.fullName).toBe('Robert Johnson');
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('throws ForbiddenException when updating another user\'s beneficiary', async () => {
      mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary, userId: 'user-001' });
      await expect(
        service.update('ben-001', 'user-999', { fullName: 'Hacker' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('soft-deletes by setting isActive=false', async () => {
      const ben = { ...mockBeneficiary };
      mockRepo.findOne.mockResolvedValue(ben);
      mockRepo.save.mockImplementation((b) => Promise.resolve(b));

      await service.remove('ben-001', 'user-001');

      expect(ben.isActive).toBe(false);
      expect(mockRepo.save).toHaveBeenCalledWith(expect.objectContaining({ isActive: false }));
    });

    it('throws NotFoundException when beneficiary not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.remove('missing', 'user-001')).rejects.toThrow(NotFoundException);
    });
  });
});

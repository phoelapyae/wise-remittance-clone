import { Test, TestingModule } from '@nestjs/testing';
import { BeneficiariesController } from './beneficiaries.controller';
import { BeneficiariesService } from './beneficiaries.service';
import { UserRole } from '../users/enums/user-role.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';

const mockUser = {
  id: 'user-001',
  email: 'alice@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.LEVEL_1,
  kycApproved: true,
};

const mockBeneficiary = {
  id: 'ben-001',
  userId: 'user-001',
  fullName: 'Bob Johnson',
  country: 'VN',
  bankName: 'Vietcombank',
  accountNumber: '0071001234567',
  isActive: true,
};

const mockService = {
  create: jest.fn(),
  findAllByUser: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('BeneficiariesController', () => {
  let controller: BeneficiariesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BeneficiariesController],
      providers: [{ provide: BeneficiariesService, useValue: mockService }],
    }).compile();

    controller = module.get<BeneficiariesController>(BeneficiariesController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('creates a beneficiary for the current user', async () => {
      mockService.create.mockResolvedValue(mockBeneficiary);

      const dto = {
        fullName: 'Bob Johnson',
        country: 'VN',
        bankName: 'Vietcombank',
        accountNumber: '0071001234567',
      };
      const result = await controller.create(mockUser as any, dto);

      expect(mockService.create).toHaveBeenCalledWith('user-001', dto);
      expect(result).toEqual(mockBeneficiary);
    });
  });

  describe('findAll', () => {
    it('returns list of beneficiaries for the current user', async () => {
      mockService.findAllByUser.mockResolvedValue([mockBeneficiary]);
      const result = await controller.findAll(mockUser as any);
      expect(mockService.findAllByUser).toHaveBeenCalledWith('user-001');
      expect(result).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('returns beneficiary by id scoped to current user', async () => {
      mockService.findOne.mockResolvedValue(mockBeneficiary);
      const result = await controller.findOne('ben-001', mockUser as any);
      expect(mockService.findOne).toHaveBeenCalledWith('ben-001', 'user-001');
      expect(result).toEqual(mockBeneficiary);
    });
  });

  describe('update', () => {
    it('updates beneficiary and returns result', async () => {
      const updated = { ...mockBeneficiary, fullName: 'Robert Johnson' };
      mockService.update.mockResolvedValue(updated);

      const result = await controller.update('ben-001', mockUser as any, {
        fullName: 'Robert Johnson',
      });

      expect(mockService.update).toHaveBeenCalledWith('ben-001', 'user-001', {
        fullName: 'Robert Johnson',
      });
      expect(result.fullName).toBe('Robert Johnson');
    });
  });

  describe('remove', () => {
    it('delegates to service remove and returns undefined', async () => {
      mockService.remove.mockResolvedValue(undefined);
      const result = await controller.remove('ben-001', mockUser as any);
      expect(mockService.remove).toHaveBeenCalledWith('ben-001', 'user-001');
      expect(result).toBeUndefined();
    });
  });
});

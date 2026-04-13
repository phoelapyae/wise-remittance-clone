import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserRole } from '../users/enums/user-role.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';

const mockUser = {
  id: 'user-001',
  email: 'alice@example.com',
  role: UserRole.SENDER,
  kycLevel: KycLevel.LEVEL_1,
  kycApproved: true,
  isActive: true,
  firstName: 'Alice',
  lastName: 'Smith',
};

const mockAuthService = {
  register: jest.fn(),
  login: jest.fn(),
  changePassword: jest.fn(),
  updateProfile: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('returns user and accessToken', async () => {
      const expected = { user: mockUser, accessToken: 'token.jwt' };
      mockAuthService.register.mockResolvedValue(expected);

      const dto = {
        email: 'alice@example.com',
        password: 'Pass123!',
        firstName: 'Alice',
        lastName: 'Smith',
        dateOfBirth: '1992-03-20',
        nationality: 'US',
        address: '456 Main St',
        phoneNumber: '+1-555-0199',
      };

      const result = await controller.register(dto);

      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('login', () => {
    it('returns user and accessToken on valid credentials', async () => {
      const expected = { user: mockUser, accessToken: 'token.jwt' };
      mockAuthService.login.mockResolvedValue(expected);

      const result = await controller.login({
        email: 'alice@example.com',
        password: 'Pass123!',
      });

      expect(result).toEqual(expected);
    });
  });

  describe('getProfile', () => {
    it('returns the current authenticated user', () => {
      const result = controller.getProfile(mockUser as any);
      expect(result).toEqual(mockUser);
    });
  });

  describe('updateProfile', () => {
    it('returns updated user', async () => {
      const updated = { ...mockUser, address: 'New Address' };
      mockAuthService.updateProfile.mockResolvedValue(updated);

      const result = await controller.updateProfile(mockUser as any, { address: 'New Address' });

      expect(mockAuthService.updateProfile).toHaveBeenCalledWith(mockUser, { address: 'New Address' });
      expect(result.address).toBe('New Address');
    });
  });

  describe('changePassword', () => {
    it('calls service and returns undefined (void)', async () => {
      mockAuthService.changePassword.mockResolvedValue(undefined);

      const result = await controller.changePassword(mockUser as any, {
        currentPassword: 'OldPass!',
        newPassword: 'NewPass123!',
      });

      expect(mockAuthService.changePassword).toHaveBeenCalledWith(mockUser, {
        currentPassword: 'OldPass!',
        newPassword: 'NewPass123!',
      });
      expect(result).toBeUndefined();
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/enums/user-role.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';

const mockUser = {
  id: 'uuid-001',
  email: 'john@example.com',
  passwordHash: '$2b$12$hashedpassword',
  role: UserRole.SENDER,
  firstName: 'John',
  lastName: 'Doe',
  dateOfBirth: '1990-01-01',
  nationality: 'US',
  address: '123 Main St',
  phoneNumber: '+1-555-0100',
  kycLevel: KycLevel.UNVERIFIED,
  kycApproved: false,
  isActive: true,
};

const mockUsersService = {
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock.jwt.token'),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'john@example.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      nationality: 'US',
      address: '123 Main St',
      phoneNumber: '+1-555-0100',
    };

    it('creates a user and returns accessToken', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(result.accessToken).toBe('mock.jwt.token');
      expect(result.user).toEqual(mockUser);
      expect(mockUsersService.create).toHaveBeenCalledWith(
        expect.objectContaining({ email: registerDto.email, role: UserRole.SENDER }),
      );
    });

    it('throws ConflictException when email already exists', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.create.mockRejectedValue(new ConflictException('Email already registered'));

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('returns user and token with valid credentials', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.login({ email: mockUser.email, password: 'Password123!' });

      expect(result.accessToken).toBe('mock.jwt.token');
      expect(result.user).toEqual(mockUser);
    });

    it('throws UnauthorizedException for unknown email', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.login({ email: 'x@x.com', password: 'pass' })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException for wrong password', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      await expect(service.login({ email: mockUser.email, password: 'wrongpass' })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException for deactivated account', async () => {
      mockUsersService.findByEmail.mockResolvedValue({ ...mockUser, isActive: false });
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      await expect(service.login({ email: mockUser.email, password: 'Password123!' })).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('changePassword', () => {
    it('updates passwordHash when current password is correct', async () => {
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('$2b$12$newhash' as never);
      mockUsersService.save.mockResolvedValue({ ...mockUser, passwordHash: '$2b$12$newhash' });

      await service.changePassword(mockUser as any, {
        currentPassword: 'OldPass123!',
        newPassword: 'NewPass456!',
      });

      expect(mockUsersService.save).toHaveBeenCalledWith(
        expect.objectContaining({ passwordHash: '$2b$12$newhash' }),
      );
    });

    it('throws BadRequestException for incorrect current password', async () => {
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      await expect(
        service.changePassword(mockUser as any, { currentPassword: 'wrong', newPassword: 'NewPass456!' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});

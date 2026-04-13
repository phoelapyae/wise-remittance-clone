"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const common_1 = require("@nestjs/common");
const bcrypt = require("bcrypt");
const auth_service_1 = require("./auth.service");
const users_service_1 = require("../users/users.service");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const mockUser = {
    id: 'uuid-001',
    email: 'john@example.com',
    passwordHash: '$2b$12$hashedpassword',
    role: user_role_enum_1.UserRole.SENDER,
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1990-01-01',
    nationality: 'US',
    address: '123 Main St',
    phoneNumber: '+1-555-0100',
    kycLevel: kyc_level_enum_1.KycLevel.UNVERIFIED,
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
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: users_service_1.UsersService, useValue: mockUsersService },
                { provide: jwt_1.JwtService, useValue: mockJwtService },
            ],
        }).compile();
        service = module.get(auth_service_1.AuthService);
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
            expect(mockUsersService.create).toHaveBeenCalledWith(expect.objectContaining({ email: registerDto.email, role: user_role_enum_1.UserRole.SENDER }));
        });
        it('throws ConflictException when email already exists', async () => {
            mockUsersService.findByEmail.mockResolvedValue(mockUser);
            mockUsersService.create.mockRejectedValue(new common_1.ConflictException('Email already registered'));
            await expect(service.register(registerDto)).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('login', () => {
        it('returns user and token with valid credentials', async () => {
            mockUsersService.findByEmail.mockResolvedValue(mockUser);
            jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);
            const result = await service.login({ email: mockUser.email, password: 'Password123!' });
            expect(result.accessToken).toBe('mock.jwt.token');
            expect(result.user).toEqual(mockUser);
        });
        it('throws UnauthorizedException for unknown email', async () => {
            mockUsersService.findByEmail.mockResolvedValue(null);
            await expect(service.login({ email: 'x@x.com', password: 'pass' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('throws UnauthorizedException for wrong password', async () => {
            mockUsersService.findByEmail.mockResolvedValue(mockUser);
            jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);
            await expect(service.login({ email: mockUser.email, password: 'wrongpass' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('throws UnauthorizedException for deactivated account', async () => {
            mockUsersService.findByEmail.mockResolvedValue({ ...mockUser, isActive: false });
            jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);
            await expect(service.login({ email: mockUser.email, password: 'Password123!' })).rejects.toThrow(common_1.UnauthorizedException);
        });
    });
    describe('changePassword', () => {
        it('updates passwordHash when current password is correct', async () => {
            jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);
            jest.spyOn(bcrypt, 'hash').mockResolvedValue('$2b$12$newhash');
            mockUsersService.save.mockResolvedValue({ ...mockUser, passwordHash: '$2b$12$newhash' });
            await service.changePassword(mockUser, {
                currentPassword: 'OldPass123!',
                newPassword: 'NewPass456!',
            });
            expect(mockUsersService.save).toHaveBeenCalledWith(expect.objectContaining({ passwordHash: '$2b$12$newhash' }));
        });
        it('throws BadRequestException for incorrect current password', async () => {
            jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);
            await expect(service.changePassword(mockUser, { currentPassword: 'wrong', newPassword: 'NewPass456!' })).rejects.toThrow(common_1.BadRequestException);
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map
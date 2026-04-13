"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const mockUser = {
    id: 'user-001',
    email: 'alice@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.LEVEL_1,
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
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [auth_controller_1.AuthController],
            providers: [{ provide: auth_service_1.AuthService, useValue: mockAuthService }],
        }).compile();
        controller = module.get(auth_controller_1.AuthController);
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
            const result = controller.getProfile(mockUser);
            expect(result).toEqual(mockUser);
        });
    });
    describe('updateProfile', () => {
        it('returns updated user', async () => {
            const updated = { ...mockUser, address: 'New Address' };
            mockAuthService.updateProfile.mockResolvedValue(updated);
            const result = await controller.updateProfile(mockUser, { address: 'New Address' });
            expect(mockAuthService.updateProfile).toHaveBeenCalledWith(mockUser, { address: 'New Address' });
            expect(result.address).toBe('New Address');
        });
    });
    describe('changePassword', () => {
        it('calls service and returns undefined (void)', async () => {
            mockAuthService.changePassword.mockResolvedValue(undefined);
            const result = await controller.changePassword(mockUser, {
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
//# sourceMappingURL=auth.controller.spec.js.map
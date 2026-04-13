"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const kyc_controller_1 = require("./kyc.controller");
const kyc_service_1 = require("./kyc.service");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const mockUser = {
    id: 'user-001',
    email: 'alice@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.UNVERIFIED,
    kycApproved: false,
};
const mockService = {
    getStatus: jest.fn(),
    submitKyc: jest.fn(),
    findPendingKycUsers: jest.fn(),
    approveKyc: jest.fn(),
    rejectKyc: jest.fn(),
};
describe('KycController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [kyc_controller_1.KycController],
            providers: [{ provide: kyc_service_1.KycService, useValue: mockService }],
        }).compile();
        controller = module.get(kyc_controller_1.KycController);
        jest.clearAllMocks();
    });
    describe('getStatus', () => {
        it('returns KYC status for current user', async () => {
            const status = {
                kycLevel: kyc_level_enum_1.KycLevel.UNVERIFIED,
                kycApproved: false,
                kycRejectionReason: null,
                idDocumentType: null,
                idDocumentNumber: null,
            };
            mockService.getStatus.mockResolvedValue(status);
            const result = await controller.getStatus(mockUser);
            expect(mockService.getStatus).toHaveBeenCalledWith('user-001');
            expect(result).toEqual(status);
        });
    });
    describe('submitKyc', () => {
        it('submits KYC documents for the current user', async () => {
            const updatedUser = { ...mockUser, idDocumentType: 'PASSPORT', idDocumentNumber: 'A123' };
            mockService.submitKyc.mockResolvedValue(updatedUser);
            const dto = { idDocumentType: 'PASSPORT', idDocumentNumber: 'A123' };
            const result = await controller.submitKyc(mockUser, dto);
            expect(mockService.submitKyc).toHaveBeenCalledWith('user-001', dto);
            expect(result.idDocumentType).toBe('PASSPORT');
        });
    });
    describe('getPendingUsers', () => {
        it('returns users pending KYC review', async () => {
            mockService.findPendingKycUsers.mockResolvedValue([mockUser]);
            const result = await controller.getPendingUsers();
            expect(result).toHaveLength(1);
            expect(mockService.findPendingKycUsers).toHaveBeenCalled();
        });
    });
    describe('approveKyc', () => {
        it('approves KYC for specified user id', async () => {
            const approved = { ...mockUser, kycApproved: true, kycLevel: kyc_level_enum_1.KycLevel.LEVEL_1 };
            mockService.approveKyc.mockResolvedValue(approved);
            const result = await controller.approveKyc('user-001');
            expect(mockService.approveKyc).toHaveBeenCalledWith('user-001');
            expect(result.kycApproved).toBe(true);
            expect(result.kycLevel).toBe(kyc_level_enum_1.KycLevel.LEVEL_1);
        });
    });
    describe('rejectKyc', () => {
        it('rejects KYC with a reason', async () => {
            const rejected = { ...mockUser, kycRejectionReason: 'Document unclear' };
            mockService.rejectKyc.mockResolvedValue(rejected);
            const result = await controller.rejectKyc('user-001', { reason: 'Document unclear' });
            expect(mockService.rejectKyc).toHaveBeenCalledWith('user-001', { reason: 'Document unclear' });
            expect(result.kycRejectionReason).toBe('Document unclear');
        });
    });
});
//# sourceMappingURL=kyc.controller.spec.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const common_1 = require("@nestjs/common");
const currencies_service_1 = require("./currencies.service");
const currency_entity_1 = require("./entities/currency.entity");
const transfer_fee_entity_1 = require("./entities/transfer-fee.entity");
const mockUsd = {
    id: 'curr-usd',
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    rateToUsd: 1.0,
    isActive: true,
};
const mockVnd = {
    id: 'curr-vnd',
    code: 'VND',
    name: 'Vietnamese Dong',
    symbol: '₫',
    rateToUsd: 24837.0,
    isActive: true,
};
const mockFee = {
    id: 'fee-001',
    fromCurrencyId: 'curr-usd',
    toCurrencyId: 'curr-vnd',
    feePercent: 1.5,
    fixedFeeUsd: 0,
    isActive: true,
};
const mockCurrencyRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
};
const mockFeeRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
};
describe('CurrenciesService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                currencies_service_1.CurrenciesService,
                { provide: (0, typeorm_1.getRepositoryToken)(currency_entity_1.Currency), useValue: mockCurrencyRepo },
                { provide: (0, typeorm_1.getRepositoryToken)(transfer_fee_entity_1.TransferFee), useValue: mockFeeRepo },
            ],
        }).compile();
        service = module.get(currencies_service_1.CurrenciesService);
        jest.clearAllMocks();
    });
    describe('findAll', () => {
        it('returns only active currencies ordered by code', async () => {
            mockCurrencyRepo.find.mockResolvedValue([mockUsd, mockVnd]);
            const result = await service.findAll();
            expect(result).toHaveLength(2);
            expect(mockCurrencyRepo.find).toHaveBeenCalledWith(expect.objectContaining({ where: { isActive: true } }));
        });
    });
    describe('findByCode', () => {
        it('returns currency when code exists (case-insensitive)', async () => {
            mockCurrencyRepo.findOne.mockResolvedValue(mockUsd);
            const result = await service.findByCode('usd');
            expect(result.code).toBe('USD');
            expect(mockCurrencyRepo.findOne).toHaveBeenCalledWith({ where: { code: 'USD' } });
        });
        it('throws NotFoundException for unknown code', async () => {
            mockCurrencyRepo.findOne.mockResolvedValue(null);
            await expect(service.findByCode('XXX')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getExchangeRates', () => {
        it('maps currencies to rate objects with numeric rateToUsd', async () => {
            mockCurrencyRepo.find.mockResolvedValue([mockUsd, mockVnd]);
            const result = await service.getExchangeRates();
            expect(result).toEqual([
                { code: 'USD', name: 'US Dollar', symbol: '$', rateToUsd: 1 },
                { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', rateToUsd: 24837 },
            ]);
        });
    });
    describe('create', () => {
        it('creates new currency and uppercases the code', async () => {
            mockCurrencyRepo.findOne.mockResolvedValue(null);
            mockCurrencyRepo.create.mockReturnValue({ ...mockUsd, code: 'THB' });
            mockCurrencyRepo.save.mockResolvedValue({ ...mockUsd, code: 'THB' });
            const result = await service.create({
                code: 'thb',
                name: 'Thai Baht',
                symbol: '฿',
                rateToUsd: 35.5,
            });
            expect(mockCurrencyRepo.create).toHaveBeenCalledWith(expect.objectContaining({ code: 'THB' }));
            expect(result.code).toBe('THB');
        });
        it('throws ConflictException when code already exists', async () => {
            mockCurrencyRepo.findOne.mockResolvedValue(mockUsd);
            await expect(service.create({ code: 'USD', name: 'US Dollar', symbol: '$', rateToUsd: 1 })).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('update', () => {
        it('updates rateToUsd and saves', async () => {
            mockCurrencyRepo.findOne.mockResolvedValue({ ...mockUsd });
            mockCurrencyRepo.save.mockImplementation((c) => Promise.resolve(c));
            const result = await service.update('USD', { rateToUsd: 1.01 });
            expect(result.rateToUsd).toBe(1.01);
            expect(mockCurrencyRepo.save).toHaveBeenCalled();
        });
    });
    describe('findFee', () => {
        it('returns active fee for currency pair', async () => {
            mockFeeRepo.findOne.mockResolvedValue(mockFee);
            const result = await service.findFee('curr-usd', 'curr-vnd');
            expect(result).toEqual(mockFee);
        });
        it('returns null when no fee rule exists', async () => {
            mockFeeRepo.findOne.mockResolvedValue(null);
            const result = await service.findFee('curr-usd', 'curr-vnd');
            expect(result).toBeNull();
        });
    });
    describe('createFee', () => {
        it('creates fee rule by resolving both currency codes', async () => {
            mockCurrencyRepo.findOne
                .mockResolvedValueOnce(mockUsd)
                .mockResolvedValueOnce(mockVnd);
            mockFeeRepo.create.mockReturnValue(mockFee);
            mockFeeRepo.save.mockResolvedValue(mockFee);
            const result = await service.createFee({
                fromCurrencyCode: 'USD',
                toCurrencyCode: 'VND',
                feePercent: 1.5,
                fixedFeeUsd: 0,
            });
            expect(mockFeeRepo.create).toHaveBeenCalledWith(expect.objectContaining({
                fromCurrencyId: 'curr-usd',
                toCurrencyId: 'curr-vnd',
                feePercent: 1.5,
            }));
            expect(result).toEqual(mockFee);
        });
    });
    describe('updateFee', () => {
        it('updates feePercent on existing fee rule', async () => {
            const fee = { ...mockFee };
            mockFeeRepo.findOne.mockResolvedValue(fee);
            mockFeeRepo.save.mockImplementation((f) => Promise.resolve(f));
            const result = await service.updateFee('fee-001', { feePercent: 2.0 });
            expect(result.feePercent).toBe(2.0);
        });
        it('throws NotFoundException for unknown fee id', async () => {
            mockFeeRepo.findOne.mockResolvedValue(null);
            await expect(service.updateFee('missing', { feePercent: 1.0 })).rejects.toThrow(common_1.NotFoundException);
        });
    });
});
//# sourceMappingURL=currencies.service.spec.js.map
import { Test, TestingModule } from '@nestjs/testing';
import { CurrenciesController } from './currencies.controller';
import { CurrenciesService } from './currencies.service';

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

const mockService = {
  findAll: jest.fn(),
  findByCode: jest.fn(),
  getExchangeRates: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
};

describe('CurrenciesController', () => {
  let controller: CurrenciesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CurrenciesController],
      providers: [{ provide: CurrenciesService, useValue: mockService }],
    }).compile();

    controller = module.get<CurrenciesController>(CurrenciesController);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns list of all active currencies', async () => {
      mockService.findAll.mockResolvedValue([mockUsd, mockVnd]);
      const result = await controller.findAll();
      expect(result).toHaveLength(2);
      expect(mockService.findAll).toHaveBeenCalled();
    });
  });

  describe('getRates', () => {
    it('returns exchange rate objects', async () => {
      const rates = [
        { code: 'USD', name: 'US Dollar', symbol: '$', rateToUsd: 1 },
        { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', rateToUsd: 24837 },
      ];
      mockService.getExchangeRates.mockResolvedValue(rates);
      const result = await controller.getRates();
      expect(result).toEqual(rates);
    });
  });

  describe('findOne', () => {
    it('returns currency by code', async () => {
      mockService.findByCode.mockResolvedValue(mockUsd);
      const result = await controller.findOne('USD');
      expect(mockService.findByCode).toHaveBeenCalledWith('USD');
      expect(result).toEqual(mockUsd);
    });
  });

  describe('create', () => {
    it('creates a new currency and returns it', async () => {
      const newCurrency = { ...mockUsd, code: 'THB', name: 'Thai Baht' };
      mockService.create.mockResolvedValue(newCurrency);

      const result = await controller.create({
        code: 'THB',
        name: 'Thai Baht',
        symbol: '฿',
        rateToUsd: 35.5,
      });

      expect(mockService.create).toHaveBeenCalled();
      expect(result.code).toBe('THB');
    });
  });

  describe('update', () => {
    it('updates currency rate and returns updated record', async () => {
      const updated = { ...mockUsd, rateToUsd: 1.01 };
      mockService.update.mockResolvedValue(updated);

      const result = await controller.update('USD', { rateToUsd: 1.01 });

      expect(mockService.update).toHaveBeenCalledWith('USD', { rateToUsd: 1.01 });
      expect(result.rateToUsd).toBe(1.01);
    });
  });
});

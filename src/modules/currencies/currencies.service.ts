import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Currency } from './entities/currency.entity';
import { TransferFee } from './entities/transfer-fee.entity';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';
import { CreateTransferFeeDto } from './dto/create-transfer-fee.dto';

@Injectable()
export class CurrenciesService {
  constructor(
    @InjectRepository(Currency)
    private readonly currenciesRepository: Repository<Currency>,
    @InjectRepository(TransferFee)
    private readonly feesRepository: Repository<TransferFee>,
  ) {}

  async findAll(): Promise<Currency[]> {
    return this.currenciesRepository.find({
      where: { isActive: true },
      order: { code: 'ASC' },
    });
  }

  async findByCode(code: string): Promise<Currency> {
    const currency = await this.currenciesRepository.findOne({
      where: { code: code.toUpperCase() },
    });
    if (!currency) throw new NotFoundException(`Currency ${code} not found`);
    return currency;
  }

  async findById(id: string): Promise<Currency> {
    const currency = await this.currenciesRepository.findOne({ where: { id } });
    if (!currency) throw new NotFoundException(`Currency ${id} not found`);
    return currency;
  }

  async getExchangeRates(): Promise<{ code: string; name: string; symbol: string; rateToUsd: number }[]> {
    const currencies = await this.findAll();
    return currencies.map((c) => ({
      code: c.code,
      name: c.name,
      symbol: c.symbol,
      rateToUsd: Number(c.rateToUsd),
    }));
  }

  async create(dto: CreateCurrencyDto): Promise<Currency> {
    const existing = await this.currenciesRepository.findOne({
      where: { code: dto.code.toUpperCase() },
    });
    if (existing) throw new ConflictException(`Currency ${dto.code} already exists`);

    const currency = this.currenciesRepository.create({
      ...dto,
      code: dto.code.toUpperCase(),
    });
    return this.currenciesRepository.save(currency);
  }

  async update(code: string, dto: UpdateCurrencyDto): Promise<Currency> {
    const currency = await this.findByCode(code);
    Object.assign(currency, dto);
    return this.currenciesRepository.save(currency);
  }

  async findFee(fromCurrencyId: string, toCurrencyId: string): Promise<TransferFee | null> {
    return this.feesRepository.findOne({
      where: { fromCurrencyId, toCurrencyId, isActive: true },
      relations: ['fromCurrency', 'toCurrency'],
    });
  }

  async findAllFees(): Promise<TransferFee[]> {
    return this.feesRepository.find({
      relations: ['fromCurrency', 'toCurrency'],
      order: { createdAt: 'DESC' },
    });
  }

  async createFee(dto: CreateTransferFeeDto): Promise<TransferFee> {
    const fromCurrency = await this.findByCode(dto.fromCurrencyCode);
    const toCurrency = await this.findByCode(dto.toCurrencyCode);

    const fee = this.feesRepository.create({
      fromCurrencyId: fromCurrency.id,
      toCurrencyId: toCurrency.id,
      feePercent: dto.feePercent,
      fixedFeeUsd: dto.fixedFeeUsd,
      isActive: dto.isActive ?? true,
    });
    return this.feesRepository.save(fee);
  }

  async updateFee(id: string, dto: Partial<CreateTransferFeeDto>): Promise<TransferFee> {
    const fee = await this.feesRepository.findOne({ where: { id } });
    if (!fee) throw new NotFoundException(`Fee rule ${id} not found`);
    if (dto.feePercent !== undefined) fee.feePercent = dto.feePercent;
    if (dto.fixedFeeUsd !== undefined) fee.fixedFeeUsd = dto.fixedFeeUsd;
    if (dto.isActive !== undefined) fee.isActive = dto.isActive;
    return this.feesRepository.save(fee);
  }
}

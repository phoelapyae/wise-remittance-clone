import { Repository } from 'typeorm';
import { Currency } from './entities/currency.entity';
import { TransferFee } from './entities/transfer-fee.entity';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';
import { CreateTransferFeeDto } from './dto/create-transfer-fee.dto';
export declare class CurrenciesService {
    private readonly currenciesRepository;
    private readonly feesRepository;
    constructor(currenciesRepository: Repository<Currency>, feesRepository: Repository<TransferFee>);
    findAll(): Promise<Currency[]>;
    findByCode(code: string): Promise<Currency>;
    findById(id: string): Promise<Currency>;
    getExchangeRates(): Promise<{
        code: string;
        name: string;
        symbol: string;
        rateToUsd: number;
    }[]>;
    create(dto: CreateCurrencyDto): Promise<Currency>;
    update(code: string, dto: UpdateCurrencyDto): Promise<Currency>;
    findFee(fromCurrencyId: string, toCurrencyId: string): Promise<TransferFee | null>;
    findAllFees(): Promise<TransferFee[]>;
    createFee(dto: CreateTransferFeeDto): Promise<TransferFee>;
    updateFee(id: string, dto: Partial<CreateTransferFeeDto>): Promise<TransferFee>;
}

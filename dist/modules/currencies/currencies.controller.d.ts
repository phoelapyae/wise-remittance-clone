import { CurrenciesService } from './currencies.service';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';
export declare class CurrenciesController {
    private readonly currenciesService;
    constructor(currenciesService: CurrenciesService);
    findAll(): Promise<import("./entities/currency.entity").Currency[]>;
    getRates(): Promise<{
        code: string;
        name: string;
        symbol: string;
        rateToUsd: number;
    }[]>;
    findOne(code: string): Promise<import("./entities/currency.entity").Currency>;
    create(dto: CreateCurrencyDto): Promise<import("./entities/currency.entity").Currency>;
    update(code: string, dto: UpdateCurrencyDto): Promise<import("./entities/currency.entity").Currency>;
}

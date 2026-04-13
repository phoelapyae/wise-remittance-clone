import { BaseEntity } from '../../../common/entities/base.entity';
import { Currency } from './currency.entity';
export declare class TransferFee extends BaseEntity {
    fromCurrency: Currency;
    fromCurrencyId: string;
    toCurrency: Currency;
    toCurrencyId: string;
    feePercent: number;
    fixedFeeUsd: number;
    isActive: boolean;
}

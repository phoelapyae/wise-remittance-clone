import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export class CreateTransferFeeDto {
  @IsString()
  @IsNotEmpty()
  fromCurrencyCode: string;

  @IsString()
  @IsNotEmpty()
  toCurrencyCode: string;

  @IsNumber()
  @Min(0)
  feePercent: number;

  @IsNumber()
  @Min(0)
  fixedFeeUsd: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

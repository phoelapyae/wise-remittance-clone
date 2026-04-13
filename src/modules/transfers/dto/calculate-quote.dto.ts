import { IsString, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class CalculateQuoteDto {
  @IsString()
  @IsNotEmpty()
  sendCurrencyCode: string;

  @IsString()
  @IsNotEmpty()
  receiveCurrencyCode: string;

  @IsNumber()
  @IsPositive()
  sendAmount: number;
}

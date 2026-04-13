import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsUUID,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateTransferDto {
  @IsString()
  @IsNotEmpty()
  sendCurrencyCode: string;

  @IsString()
  @IsNotEmpty()
  receiveCurrencyCode: string;

  @IsNumber()
  @IsPositive()
  sendAmount: number;

  @IsUUID()
  beneficiaryId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  purposeOfTransfer: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  senderNote?: string;
}

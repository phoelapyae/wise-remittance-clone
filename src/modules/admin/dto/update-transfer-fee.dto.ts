import { IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';

export class UpdateTransferFeeDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  feePercent?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fixedFeeUsd?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

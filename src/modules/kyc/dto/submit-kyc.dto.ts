import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class SubmitKycDto {
  @IsString()
  @IsNotEmpty()
  idDocumentType: string;

  @IsString()
  @IsNotEmpty()
  idDocumentNumber: string;

  @IsOptional()
  @IsString()
  idDocumentUrl?: string;
}

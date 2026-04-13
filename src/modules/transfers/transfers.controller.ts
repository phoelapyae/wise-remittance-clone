import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { KycGuard } from '../../common/guards/kyc.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequiredKycLevel } from '../../common/decorators/kyc-level.decorator';
import { User } from '../users/entities/user.entity';
import { KycLevel } from '../users/enums/kyc-level.enum';

@Controller('transfers')
@UseGuards(JwtAuthGuard)
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post('quote')
  @HttpCode(HttpStatus.OK)
  calculateQuote(@Body() dto: CalculateQuoteDto) {
    return this.transfersService.calculateQuote(dto);
  }

  @Post()
  @UseGuards(KycGuard)
  @RequiredKycLevel(KycLevel.LEVEL_1)
  @HttpCode(HttpStatus.CREATED)
  createTransfer(@CurrentUser() user: User, @Body() dto: CreateTransferDto) {
    return this.transfersService.createTransfer(user, dto);
  }

  @Get(':id')
  @UseGuards(KycGuard)
  @RequiredKycLevel(KycLevel.LEVEL_1)
  getDetail(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transfersService.getTransferDetail(id, user.id);
  }

  @Post(':id/confirm')
  @UseGuards(KycGuard)
  @RequiredKycLevel(KycLevel.LEVEL_1)
  @HttpCode(HttpStatus.OK)
  confirm(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transfersService.confirmTransfer(id, user.id);
  }

  @Post(':id/cancel')
  @UseGuards(KycGuard)
  @RequiredKycLevel(KycLevel.LEVEL_1)
  @HttpCode(HttpStatus.OK)
  cancel(@Param('id') id: string, @CurrentUser() user: User) {
    return this.transfersService.cancelTransfer(id, user.id);
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';
import { UpdateTransferFeeDto } from './dto/update-transfer-fee.dto';
import { CreateTransferFeeDto } from '../currencies/dto/create-transfer-fee.dto';
import { ListTransactionsDto } from '../transactions/dto/list-transactions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ── Transactions ────────────────────────────────────────────────
  @Get('transactions')
  getAllTransactions(@Query() dto: ListTransactionsDto) {
    return this.adminService.getAllTransactions(dto);
  }

  @Get('transactions/:id')
  getTransaction(@Param('id') id: string) {
    return this.adminService.getTransaction(id);
  }

  @Put('transactions/:id/status')
  updateTransactionStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTransactionStatusDto,
  ) {
    return this.adminService.updateTransactionStatus(id, dto);
  }

  // ── Transfer Fees ────────────────────────────────────────────────
  @Get('fees')
  getAllFees() {
    return this.adminService.getAllFees();
  }

  @Post('fees')
  @HttpCode(HttpStatus.CREATED)
  createFee(@Body() dto: CreateTransferFeeDto) {
    return this.adminService.createFee(dto);
  }

  @Put('fees/:id')
  updateFee(@Param('id') id: string, @Body() dto: UpdateTransferFeeDto) {
    return this.adminService.updateFee(id, dto);
  }

  // ── Users ────────────────────────────────────────────────────────
  @Get('users')
  getAllUsers(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.adminService.getAllUsers(Number(page), Number(limit));
  }
}

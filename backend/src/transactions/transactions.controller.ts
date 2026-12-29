import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { AccountType } from './transactions.types';

@Controller('api')
export class TransactionsController {
  constructor(
    @Inject(TransactionsService)
    private readonly transactionsService: TransactionsService,
  ) {}

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('dashboard')
  getDashboard(
    @Query('account') account?: 'all' | AccountType,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.transactionsService.getDashboard({ account, from, to });
  }

  @Get('transactions')
  getTransactions(
    @Query('account') account?: 'all' | AccountType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('month') month?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.transactionsService.getTransactions({
      account,
      from,
      to,
      month,
      category,
      search,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Patch('transactions/:id/category')
  updateCategory(
    @Param('id') id: string,
    @Body('category') category: string,
  ) {
    return this.transactionsService.updateCategory(id, category);
  }

  @Post('reload')
  reload() {
    return this.transactionsService.reload();
  }
}

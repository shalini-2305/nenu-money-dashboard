import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({
  controllers: [TransactionsController],
  providers: [StorageService, TransactionsService],
})
export class TransactionsModule {}

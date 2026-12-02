import { IsIn } from 'class-validator';
import type { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsIn(['APPROVED', 'REJECTED', 'BORROWED', 'RETURNED'])
  status!: BorrowStatus;
}
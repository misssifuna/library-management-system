import {
  IsDateString,
  IsIn,
  IsOptional,
} from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status!: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

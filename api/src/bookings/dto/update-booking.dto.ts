import { IsIn } from 'class-validator';

export class UpdateBookingDto {
  @IsIn(['CONFIRMED', 'CANCELLED'])
  status!: 'CONFIRMED' | 'CANCELLED';
}

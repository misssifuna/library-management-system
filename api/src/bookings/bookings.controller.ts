import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingsService } from './bookings.service';
import { UpdateBookingDto } from './dto/update-booking.dto';

interface AuthenticatedRequest {
  user: {
    id: number;
    role: 'PATRON' | 'LIBRARIAN';
  };
}

@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post('bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(request.user.id, dto);
  }

    @Get('admin/bookings')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('LIBRARIAN')
    findAll() {
      return this.bookingsService.findAll();
    }

    @Patch('admin/bookings/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('LIBRARIAN')
    updateStatus(
      @Param('id', ParseIntPipe) id: number,
      @Body() dto: UpdateBookingDto,
    ) {
      return this.bookingsService.updateStatus(id, dto);
     }
    }

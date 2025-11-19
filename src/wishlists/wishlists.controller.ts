import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WishlistsService } from './wishlists.service';
import { CreateWishItemDto } from './dto/create-wishlist.dto';
import type { Request } from 'express';
import { ObjectId } from 'typeorm';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/users/entities/user.entity';

@Controller('wishlists')
export class WishlistsController {
  constructor(private readonly wishlistsService: WishlistsService) {}
  @Roles(Role.CUSTOMER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createWishlistDto: CreateWishItemDto, @Req() req: Request) {
    const userId = req?.['user'].id as ObjectId;
    return this.wishlistsService.create(userId, createWishlistDto);
  }

  @Roles(Role.CUSTOMER)
  @Get()
  @HttpCode(HttpStatus.OK)
  async findOne(@Req() req: Request) {
    const userId = req?.['user'].id as ObjectId;
    const data = await this.wishlistsService.findUserById(userId);
    return {
      message: 'wishlist fetched successfully',
      data,
    };
  }
  
  @Roles(Role.CUSTOMER)
  @Delete()
  @HttpCode(HttpStatus.OK)
  async remove(
    @Body() createWishlistDto: CreateWishItemDto,
    @Req() req: Request,
  ) {
    const userId = req?.['user'].id as ObjectId;
    const data = await this.wishlistsService.remove(userId, createWishlistDto);

    return {
      message: 'wishItem removed successfully',
      data,
    };
  }
}

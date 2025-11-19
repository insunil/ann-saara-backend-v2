import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CartsService } from './carts.service';
import { CreateCartItemDto } from './dto/create-cart.dto';
import type { Request } from 'express';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/users/entities/user.entity';
import { RemoveCartItemDto, UpdateCartItemDto } from './dto/update-cart.dto';
import { ObjectId } from 'typeorm';

@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}
  @Roles(Role.CUSTOMER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createCartItemDto: CreateCartItemDto,
    @Req() req: Request,
  ) {
    const userId = req?.['user'].id as ObjectId;
    console.log('controller=', userId);
    const data = await this.cartsService.create(userId, createCartItemDto);
    return {
      message: 'cart created successfully',
      data,
    };
  }

  @Roles(Role.CUSTOMER)
  @Get()
  @HttpCode(HttpStatus.OK)
  async findOne(@Req() req: Request) {
     const userId = req?.['user'].id as ObjectId;
    const data = await this.cartsService.findOne(userId);
    return {
      message: 'Cart fetched successfully',
      data,
    };
  }

  @Patch('/update-quantity')
  @HttpCode(HttpStatus.OK)
  update(@Body() updateCartIemDto: UpdateCartItemDto, @Req() req: Request) {
    const userId = req?.['user'].id as ObjectId;
    return this.cartsService.updateQuantity(userId, updateCartIemDto);
  }

  @Patch('/remove')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Body() removeCartItemDto: RemoveCartItemDto,
    @Req() req: Request,
  ) {
    const userId = req?.['user'].id as ObjectId;
    const data = await this.cartsService.removeCartItem(
      userId,
      removeCartItemDto,
    );
    return {
      mesage: 'Item removed duccessfully',
      data,
    };
  }

  @Delete()
  async deleteCart(@Req() req: Request) {
    const userId = req?.['user'].id as ObjectId;
    return await this.cartsService.deleteCart(userId);
  }
}

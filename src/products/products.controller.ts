import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/users/entities/user.entity';
import { Public } from 'src/decorators/public.decorator';
import { ObjectId } from 'typeorm';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Roles(Role.ADMIN)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createProductDto: CreateProductDto) {
    const data = await this.productsService.create(createProductDto);
    return {
      message: 'Product created successfully',
      data: data,
    };
  }

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('category') category: string = '',
    @Query('name') name: string = '',
    @Query('productCode') productCode: string = '',
    @Query('isActive') isActive:'active'|'inactive'|'all'='all',
    @Query('minPrice') minPrice: string = '',
    @Query('maxPrice') maxPrice: string = '',
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const [data, pageNum, limitNum] = await this.productsService.findAll(
      category,
      name,
      productCode,
      isActive,
      +minPrice,
      +maxPrice,
      +page,
      +limit,
    );
    return {
      message: 'Products fetched successfully',
      data: data,
      page: pageNum,
      limit: limitNum,
    };
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: ObjectId) {
    const data = await this.productsService.findOne(id);
    return {
      message: 'Product fetched successfully',
      data: data,
    };
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: ObjectId,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const data = await this.productsService.update(id, updateProductDto);
    return {
      message: 'Product updated successfully',
      data: data,
    };
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: ObjectId) {
    const data = await this.productsService.remove(id);
    return {
      message: 'Product deleted successfully',
      data: data,
    };
  }
}

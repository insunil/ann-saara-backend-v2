import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';
import { TwilioService } from './twilio/twilio.service';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { CommonService } from './services/common/common.service';
import { ProductsController } from './products/products.controller';
import { ProductsService } from './products/products.service';
import { CategoriesController } from './categories/categories.controller';
import { CategoriesService } from './categories/categories.service';
import { Product } from './products/entities/product.entity';
import { Category } from './categories/entities/category.entity';
import { CouponsController } from './coupons/coupons.controller';
import { CouponsService } from './coupons/coupons.service';
import { Coupon } from './coupons/entities/coupon.entity';
import { APP_GUARD } from '@nestjs/core';
import { AuthAndRolesGuard } from './auth/authAndRoleGuard';
import { CartsController } from './carts/carts.controller';
import { CartsService } from './carts/carts.service';
import { Cart } from './carts/entities/cart.entity';
import { FilesController } from './files/files.controller';
import { FilesService } from './files/files.service';
import { WishlistsController } from './wishlists/wishlists.controller';
import { WishlistsService } from './wishlists/wishlists.service';
import { Wishlist } from './wishlists/entities/wishlist.entity';
import { RedisModule } from '@nestjs-modules/ioredis';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mongodb',
        url: configService.get('MONGODB_URI'),
        entities: [],
        synchronize: true,
        logging: true,
        autoLoadEntities: true,
      }),
    }),
    TypeOrmModule.forFeature([User, Product, Category, Coupon, Cart,Wishlist]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        global: true,
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '10d' },
      }),
    }),
   /* RedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'single',
        url: configService.getOrThrow<string>('REDIS_URL'),
      }),
    }),*/
  ],
  controllers: [
    UsersController,
    AuthController,
    ProductsController,
    CategoriesController,
    CouponsController,
    CartsController,
    FilesController,
    WishlistsController
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthAndRolesGuard,
    },
    UsersService,
    TwilioService,
    AuthService,
    CommonService,
    ProductsService,
    CategoriesService,
    CouponsService,
    CartsService,
    FilesService,
    WishlistsService
  ],
})
export class AppModule {}

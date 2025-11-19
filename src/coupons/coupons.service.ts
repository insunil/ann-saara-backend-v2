import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ApplyCouponDto, CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Coupon, DiscountType } from './entities/coupon.entity';
import { MongoError, MongoRepository } from 'typeorm';
import { ProductsService } from 'src/products/products.service';
import { ObjectId } from 'mongodb';
import { CartItem } from 'src/carts/entities/cart.entity';
import { CartsService } from 'src/carts/carts.service';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: MongoRepository<Coupon>,
    private readonly productService: ProductsService,
    private readonly cartService: CartsService,
  ) {}
  async create(createCouponDto: CreateCouponDto) {
    console.log(createCouponDto);
    // Check if productIds exist
    if (createCouponDto.productIds && createCouponDto.productIds.length > 0) {
      const existingProducts = await this.productService.findByIds(
        createCouponDto.productIds,
      );
      console.log(existingProducts);

      if (existingProducts.length !== createCouponDto.productIds.length) {
        throw new HttpException('Some productIds do not exist',HttpStatus.BAD_REQUEST);
      }
      // Convert products → Product ObjectId array
      const existingProductIds = existingProducts.map((p) => p._id);

      const filter = {
        where: {
          isActive: true,
          productIds: { $in: existingProductIds },
        } as any,
      };
      const existingCoupon = await this.couponRepository.findOne(filter);
      console.log(existingCoupon, 'here');
      if (existingCoupon) {
        throw new HttpException('Product already used in another coupon',HttpStatus.NOT_FOUND);
      }
    }
    const coupon = this.couponRepository.create({
      ...createCouponDto,
    });

    const data = await this.couponRepository
      .save(coupon)
      .catch((error: MongoError) => {
        if (error.code === 11000) {
          throw new HttpException('Duplicate Key Error',HttpStatus.NOT_FOUND);
        } else {
          throw new HttpException('Database Error',HttpStatus.BAD_REQUEST);
        }
      });
    return data;
  }

  async applyProductSpecificCoupon(item: CartItem): Promise<CartItem> {
    const filter = {
      productIds: item.productId,
      isActive: true,
    };

    const coupon = await this.couponRepository.findOneBy(filter as any);
    console.log(coupon);
    if (!coupon) {
      item.amountAfterDiscount = item.amountBeforeDiscount - item.discount;
      return item;
    }

    const isBuyXGetX = coupon.discountType === DiscountType.BUYXGETX;
    if (isBuyXGetX) {
      const required = coupon.requiredQuantity as number;
      const free = coupon.freeQuantity as number;

      if (item.quantity >= required + free) {
        const freeUnits = Math.floor(item.quantity / (required + free)) * free;
        item.discount = freeUnits * item.price;

        item.appliedCoupons = {
          couponCode: coupon.couponCode,
          discount: item.discount,
          isProductSpecific: true,
        };
      } else {
        item.appliedCoupons = null;
        item.discount = 0;
      }
    } else {
      if (item.amountBeforeDiscount >= (coupon.minPurchaseAmount as number)) {
        switch (coupon.discountType) {
          case DiscountType.PERCENTAGE:
            item.discount =
              item.amountBeforeDiscount *
              ((coupon.discountValue as number) / 100);
            console.log(coupon.maxPercentageDiscount, 'max');
            if (
              (coupon.maxPercentageDiscount as number) > 0 &&
              item.discount > (coupon.maxPercentageDiscount as number)
            ) {
              item.discount = coupon.maxPercentageDiscount as number;
            }
            break;

          case DiscountType.FLAT:
            item.discount = coupon.discountValue as number;

            if (item.discount > item.amountBeforeDiscount) {
              item.discount = item.amountBeforeDiscount;
            }
            break;
        }

        item.appliedCoupons = {
          couponCode: coupon.couponCode,
          discount: item.discount,
          isProductSpecific: true,
        };
      } else {
        item.appliedCoupons = null;
        item.discount = 0;
      }
    }

    item.amountAfterDiscount = item.amountBeforeDiscount - item.discount;
    console.log('item=', item);
    return item;
  }

  async applyCoupon(userId: ObjectId, dto: ApplyCouponDto) {
    const { couponCode } = dto;

    const coupon = await this.couponRepository.findOneBy({
      couponCode,
      isActive: true,
    } as any);

    if (!coupon) {
      throw new HttpException(
        'Coupon not found or inactive',
        HttpStatus.NOT_FOUND,
      );
    }

    if (!coupon.isMultipleTimeUse) {
      const alreadyUsed = (coupon.usedByUserIds || []).some(
        (id) => id.toString() === userId.toString(),
      );

      if (alreadyUsed) {
        throw new HttpException('Coupon already used by this user',HttpStatus.BAD_REQUEST);
      }
    }

    if (coupon.productIds && coupon.productIds.length > 0) {
      throw new HttpException(
        'This is product Specific coupon',
        HttpStatus.NOT_FOUND,
      );
    }

    const cart = await this.cartService.findOneByUserId(userId);
    console.log('cart=', cart, userId);
    if (!cart) {
      throw new HttpException('Cart not found', HttpStatus.NOT_FOUND);
    }

    //Recalculate entire cart
    let cartTotal = 0;
    let cartDiscount = 0;

    for (const item of cart.cartItems) {
      item.amountBeforeDiscount = item.quantity * item.price;

      // Skip items with product-specific coupon
      if (item.appliedCoupons?.isProductSpecific) {
        cartTotal += item.amountBeforeDiscount;
        cartDiscount += item.discount || 0;
        continue;
      }

      let newDiscount = 0;

      if (item.amountBeforeDiscount >= (coupon?.minPurchaseAmount as number)) {
        switch (coupon.discountType) {
          case 'percentage':
            newDiscount =
              item.amountBeforeDiscount *
              ((coupon.discountValue as number) / 100);

            if (
              coupon.maxPercentageDiscount &&
              newDiscount > coupon.maxPercentageDiscount
            ) {
              newDiscount = coupon.maxPercentageDiscount;
            }
            break;

          case 'flat':
            newDiscount = Math.min(
              coupon.discountValue as number,
              item.amountBeforeDiscount,
            );
            break;
        }
      }

      // Apply only if better discount
      if (newDiscount > (item.discount || 0)) {
        item.discount = newDiscount;
        item.appliedCoupons = {
          couponCode: coupon.couponCode,
          discount: newDiscount,
          isProductSpecific: false,
        };
      }

      item.amountAfterDiscount = item.amountBeforeDiscount - item.discount;

      cartTotal += item.amountBeforeDiscount;
      cartDiscount += item.discount;
    }

    cart.amountBeforeDiscount = cartTotal;
    cart.discount = cartDiscount;
    cart.amountAfterDiscount = cartTotal - cartDiscount;

    await this.cartService.update(cart);

    return {
      cart,
      coupon,
    };
  }

  async findAll() {
    return await this.couponRepository.find();
  }

  async findOne(_id: ObjectId) {
    return await this.couponRepository.findOneBy({ _id: new ObjectId(_id) });
  }

  async update(_id: ObjectId, updateCouponDto: UpdateCouponDto) {
    const couponId = new ObjectId(_id);
    const coupon = await this.couponRepository.findOneBy({ _id: couponId });
    if (!coupon) {
      throw new HttpException('Coupon not found',HttpStatus.BAD_REQUEST);
    }
    const updatedProduct = {
      ...coupon,
      ...updateCouponDto,
      _id: couponId,
    };
    return await this.couponRepository.save(updatedProduct);
  }

  async remove(_id: ObjectId) {
    const updated = await this.couponRepository.findOneAndUpdate(
      { _id: new ObjectId(_id) },
      { $set: { isActive: false, updatedAt: new Date() } },
      { returnDocument: 'after' },
    );

    if (!updated) {
      throw new HttpException('coupon not found',HttpStatus.BAD_REQUEST);
    }
    return updated;
  }
}

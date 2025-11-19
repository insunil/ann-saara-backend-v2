import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart, CartItem } from './entities/cart.entity';
import { MongoRepository } from 'typeorm';
import { ProductsService } from 'src/products/products.service';
import { ObjectId } from 'mongodb';
import { CreateCartItemDto } from './dto/create-cart.dto';
import { RemoveCartItemDto, UpdateCartItemDto } from './dto/update-cart.dto';
import { CouponsService } from 'src/coupons/coupons.service';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: MongoRepository<Cart>,
    @Inject(forwardRef(() => CouponsService))
    private readonly couponService: CouponsService,
    private readonly productService: ProductsService,
  ) {}

  async create(userIdStr: ObjectId, itemDto: CreateCartItemDto): Promise<Cart> {
    const price = await this.productService.findProductPrice(
      itemDto.productId,
      itemDto.variantId,
    );
    const userId = new ObjectId(userIdStr);
    console.log(userId);
    const newItem = {
      id: new ObjectId(),
      productId: itemDto.productId,
      productName: itemDto.productName,
      variantId: itemDto.variantId,
      variantName: itemDto.variantName,
      quantity: itemDto.quantity,
      price,
      amountBeforeDiscount: price * itemDto.quantity,
      discount: 0,
      amountAfterDiscount: price * itemDto.quantity,
    };

    let cart: Cart | null = await this.cartRepository.findOneBy({
      userId: userId,
    });
    console.log(cart);
    if (!cart) {
      // new cart
      let tempItem =
        await this.couponService.applyProductSpecificCoupon(newItem);

      const amountBeforeDiscount = tempItem.amountBeforeDiscount;
      const newCart = this.cartRepository.create({
        userId,
        cartItems: [tempItem],
        amountBeforeDiscount,
        discount: tempItem.discount,
        amountAfterDiscount: amountBeforeDiscount - tempItem.discount,
      });
      return this.cartRepository.save(newCart);
    }

    const existingIndex = cart.cartItems.findIndex(
      (item) =>
        item.productId.toHexString() === newItem.productId.toHexString() &&
        item.variantId.toHexString() === newItem.variantId.toHexString(),
    );
    if (existingIndex > -1) {
      // Update existing item quantity
      cart.cartItems[existingIndex].quantity = newItem.quantity;
      cart.cartItems[existingIndex].amountBeforeDiscount =
        cart.cartItems[existingIndex].price *
        cart.cartItems[existingIndex].quantity;
      console.log('here=', cart.cartItems[existingIndex]);
      cart.cartItems[existingIndex] =
        await this.couponService.applyProductSpecificCoupon(
          cart.cartItems[existingIndex],
        );
      console.log(cart.cartItems[existingIndex], '--');
    } else {
      let tempItem =
        await this.couponService.applyProductSpecificCoupon(newItem);
      cart.cartItems.push(tempItem);
    }

    cart.amountBeforeDiscount = 0;
    cart.discount = 0;

    for (const item of cart.cartItems) {
      cart.amountBeforeDiscount += item.amountBeforeDiscount;
      cart.discount += item.discount || 0;
    }

    cart.amountAfterDiscount = cart.amountBeforeDiscount - cart.discount;
    return this.cartRepository.save(cart);
  }

  async findOne(_id: ObjectId) {
   const cart = await this.cartRepository.findOneBy({userId:new ObjectId(_id)});
  if (!cart) {
    throw new HttpException('Cart not found',HttpStatus.NOT_FOUND);
  }
   const updatedCart = await this.syncAndCleanCart(cart);

  return {
    statusCode: 200,
    message: 'Cart fetched and synced successfully',
    data: updatedCart,
  };
  }

  async findOneByUserId(_id: ObjectId) {
    return await this.cartRepository.findOneBy({ userId: new ObjectId(_id) });
  }

  async updateQuantity(userIdStr: ObjectId, cartItem: UpdateCartItemDto) {
    const userId = new ObjectId(userIdStr);
    let cart = await this.cartRepository.findOneBy({ userId: userId });
    if (!cart) {
      throw new HttpException('Cart not found', HttpStatus.NOT_FOUND);
    }
    console.log(cartItem.variantId);
    const existingIndex = cart.cartItems.findIndex(
      (item) =>
        item.productId.toHexString() === cartItem.productId.toHexString() &&
        item.variantId.toHexString() === cartItem.variantId.toHexString(),
    );
    console.log(cart.cartItems[existingIndex]);
    if (existingIndex > -1) {
      cart.cartItems[existingIndex].quantity = cartItem.quantity;
      cart.cartItems[existingIndex].amountBeforeDiscount =
        cart.cartItems[existingIndex].price *
        cart.cartItems[existingIndex].quantity;
      cart.cartItems[existingIndex].discount = 0;
      cart.cartItems[existingIndex] =
        await this.couponService.applyProductSpecificCoupon(
          cart.cartItems[existingIndex],
        );
    } else {
      throw new HttpException('Item not found in cart', HttpStatus.NOT_FOUND);
    }

    let totalBeforeDiscount = 0;
    let totalDiscount = 0;

    for (const ci of cart.cartItems) {
      totalBeforeDiscount += ci.amountBeforeDiscount;
      totalDiscount += ci.discount || 0;
    }

    cart.amountBeforeDiscount = totalBeforeDiscount;
    cart.discount = totalDiscount;
    cart.amountAfterDiscount = totalBeforeDiscount - totalDiscount;

    const updatedCart = await this.cartRepository.save(cart);

    return {
      message: 'Quantity updated',
      cart: updatedCart,
    };
  }
  /*
async removeCartItem(userId: string, removeItem:RemoveCartItemDto) {
  const cart = await this.cartRepository.findOneBy({
    userId: new ObjectId(userId),
  });

  if (!cart) {
    throw new HttpException('Cart not found',HttpStatus.NOT_FOUND);
  }

  // Step 1: Find item index
  const index = cart.cartItems.findIndex(
    (item) =>
      item.productId.toHexString() === removeItem.productId.toHexString() &&
      item.variantId.toHexString() === removeItem.variantId.toHexString(),
  );

  if (index === -1) {
    throw new HttpException('Cart item not found',HttpStatus.NOT_FOUND);
  }

  
  cart.cartItems.splice(index, 1);

   cart.amountBeforeDiscount = cart.cartItems.reduce(
      (sum, i) => sum +i.amountBeforeDiscount,0);
    cart.discount = cart.cartItems.reduce((sum, i) => sum + (i.discount || 0), 0);
    cart.amountAfterDiscount = cart.amountBeforeDiscount - cart.discount;

  const result = await this.cartRepository.save(cart);

return result;
}
*/
  // this is optimise code
  async removeCartItem(userId: ObjectId, dto: RemoveCartItemDto) {
    const userObjectId = new ObjectId(userId);
    const productId = dto.productId;
    const variantId = dto.variantId;

    const result = await this.cartRepository.findOneAndUpdate(
      {
        userId: userObjectId,
        'cartItems.productId': productId,
        'cartItems.variantId': variantId,
      },
      [
        {
          $set: {
            cartItems: {
              $filter: {
                input: '$cartItems',
                as: 'item',
                cond: {
                  $not: {
                    $and: [
                      { $eq: ['$$item.productId', productId] },
                      { $eq: ['$$item.variantId', variantId] },
                    ],
                  },
                },
              },
            },
          },
        },
        {
          $set: {
            amountBeforeDiscount: {
              $sum: '$cartItems.amountBeforeDiscount',
            },
            discount: {
              $sum: '$cartItems.discount',
            },
          },
        },
        {
          $set: {
            amountAfterDiscount: {
              $subtract: ['$amountBeforeDiscount', '$discount'],
            },
          },
        },
      ],
      { returnDocument: 'after' },
    );

    if (!result) {
      throw new HttpException('Cart or item not found', HttpStatus.NOT_FOUND);
    }

    return result;
  }

  //  update cart .this contain updated userId
  async update(cart: Cart) {
    return await this.cartRepository.save(cart);
  }

  async deleteCart(userId: ObjectId) {
    const result = await this.cartRepository.deleteOne({
      userId: new ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new HttpException('Cart not found', HttpStatus.NOT_FOUND);
    }

    return { message: 'Cart deleted successfully' };
  }

  async syncAndCleanCart(cart: Cart) {
    const productIds = cart.cartItems.map((i) => i.productId);
    if (productIds.length === 0) {
      return cart;
    }

    const products = await this.productService.findByIds(productIds);

    const productMap = new Map<string, Product>();
    for (const p of products) {
      productMap.set(p._id.toString(), p);
    }

    const updatedItems: CartItem[] = [];

    for (const item of cart.cartItems) {
      const product = productMap.get(item.productId.toString());

      // product missing → removed
      if (!product) {
        continue;
      }

      // find matching variant
      const variant = product.variants.find(
        (v) => v.id.toString() === item.variantId.toString(),
      );

      // variant missing → removed
      if (!variant) {
        continue;
      }

      // price changed → removed
      if (variant.price !== item.price) {
        continue;
      }

      // valid → keep item
      updatedItems.push(item);
    }

     cart.cartItems = updatedItems;
    cart.amountBeforeDiscount = 0;
    cart.discount = 0;
    for (const item of cart.cartItems) {
      cart.amountBeforeDiscount += item.amountBeforeDiscount;
      cart.discount += item.discount || 0;
    }

    cart.amountAfterDiscount = cart.amountBeforeDiscount - cart.discount;
    return this.cartRepository.save(cart);
  }
}
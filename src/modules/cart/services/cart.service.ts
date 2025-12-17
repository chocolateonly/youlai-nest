import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { CartItem } from "../entities/cart-item.entity";

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>
  ) {}

  /**
   * 获取用户购物车列表
   * @param memberId 会员ID
   */
  async getCartItemList(memberId: number) {
    return await this.cartItemRepository.find({
      where: { memberId }
    });
  }

  /**
   * 添加商品到购物车
   * @param memberId 会员ID
   * @param skuId SKU ID
   * @param data 商品数据
   */
  async addCartItem(memberId: number, skuId: number, data: any) {
    const count = data?.count || 1;
    
    // 检查购物车中是否已存在该商品
    const existingItem = await this.cartItemRepository.findOne({
      where: { memberId, skuId }
    });

    if (existingItem) {
      // 如果已存在，则增加数量
      await this.cartItemRepository.update(existingItem.id, {
        count: existingItem.count + count,
        updateTime: new Date()
      });
      return await this.cartItemRepository.findOne({ where: { id: existingItem.id } });
    } else {
      // 如果不存在，则创建新记录
      const cartItem = this.cartItemRepository.create({
        memberId,
        skuId,
        skuName: data.skuName,
        spuId: data.spuId,
        spuName: data.spuName,
        picUrl: data.picUrl,
        price: data.price,
        count,
        checked: 1,
        createTime: new Date(),
        updateTime: new Date()
      });
      return await this.cartItemRepository.save(cartItem);
    }
  }

  /**
   * 更新购物车商品
   * @param memberId 会员ID
   * @param skuId SKU ID
   * @param data 更新数据
   */
  async updateCartItem(memberId: number, skuId: number, data: Partial<CartItem>) {
    const cartItem = await this.cartItemRepository.findOne({
      where: { memberId, skuId }
    });

    if (cartItem) {
      await this.cartItemRepository.update(cartItem.id, {
        ...data,
        updateTime: new Date()
      });
      return await this.cartItemRepository.findOne({ where: { id: cartItem.id } });
    }
    return null;
  }

  /**
   * 删除购物车商品
   * @param memberId 会员ID
   * @param skuId SKU ID
   */
  async removeCartItem(memberId: number, skuId: number) {
    const cartItem = await this.cartItemRepository.findOne({
      where: { memberId, skuId }
    });

    if (cartItem) {
      await this.cartItemRepository.delete(cartItem.id);
      return true;
    }
    return false;
  }

  /**
   * 清空购物车
   * @param memberId 会员ID
   */
  async clearCart(memberId: number) {
    await this.cartItemRepository.delete({ memberId });
    return true;
  }

  /**
   * 全选/全不选
   * @param memberId 会员ID
   * @param checked 是否选中 (0: 不选中, 1: 选中)
   */
  async checkAll(memberId: number, checked: number) {
    await this.cartItemRepository.update(
      { memberId },
      { checked, updateTime: new Date() }
    );
    return true;
  }
}
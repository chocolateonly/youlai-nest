import { Controller, Get, Post, Put, Delete, Query, Body, Param, Request } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CartService } from "../services/cart.service";

@ApiTags("购物车接口")
@Controller("mall-oms/app-api/v1/carts")
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @ApiOperation({ summary: "查询购物车" })
  @Get()
  async getCart(@Request() req) {
    try {
      // 从请求中获取会员ID，这里假设通过某种方式获取到 memberId
      const memberId = req.user?.id || 1; // 示例默认值
      const data = await this.cartService.getCartItemList(memberId);
      return data;
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "添加购物车" })
  @Post()
  async addCartItem(@Request() req, @Query("skuId") skuId: number, @Body() body: any) {
    try {
      const memberId = req.user?.id || 1; // 示例默认值
      const data = await this.cartService.addCartItem(memberId, skuId, body);
      return data;
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "更新购物车商品" })
  @Put("skuId/:skuId")
  async updateCartItem(
    @Request() req,
    @Param("skuId") skuId: number,
    @Body() data: any
  ) {
    try {
      const memberId = req.user?.id || 1; // 示例默认值
      const result = await this.cartService.updateCartItem(memberId, skuId, data);
      if (!result) {
        return {
          code: "B0001",
          data: null,
          msg: "购物车商品不存在"
        };
      }
      return result;
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "批量删除购物车商品" })
  @Delete("skuId/:skuId")
  async removeCartItem(@Request() req, @Param("skuId") skuId: number) {
    try {
      const memberId = req.user?.id || 1; // 示例默认值
      const result = await this.cartService.removeCartItem(memberId, skuId);
      if (!result) {
        return {
          code: "B0001",
          data: false,
          msg: "购物车商品不存在"
        };
      }
      return result;
    } catch (error) {
      return {
        code: "B0001",
        data: false,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "清空购物车" })
  @Delete()
  async clearCart(@Request() req) {
    try {
      const memberId = req.user?.id || 1; // 示例默认值
      const result = await this.cartService.clearCart(memberId);
      return result;
    } catch (error) {
      return {
        code: "B0001",
        data: false,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "全选/全不选" })
  @Post("_check")
  async checkAll(@Request() req, @Query("checked") checked: number) {
    try {
      const memberId = req.user?.id || 1; // 示例默认值
      const result = await this.cartService.checkAll(memberId, checked);
      return result;
    } catch (error) {
      return {
        code: "B0001",
        data: false,
        msg: error.message
      };
    }
  }
}
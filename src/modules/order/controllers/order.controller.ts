import { Controller, Get, Post, Put, Delete, Query, Body, Param, Request, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { OrderService } from "../services/order.service";
import { AuthGuard } from "@nestjs/passport";

@ApiTags("订单接口")
@Controller("mall-oms/app-api/v1/orders")
@UseGuards(AuthGuard('member-jwt'))
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({ summary: "获取订单分页列表" })
  @Get()
  async getOrderPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("status") status: number,
    @Request() req
  ) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    // 添加会员ID过滤条件
    return await this.orderService.getOrderPage(pageNum, pageSize, memberId, status);
  }

  @ApiOperation({ summary: "获取订单详情" })
  @Get(":orderId")
  async getOrderDetail(@Param("orderId") orderId: string, @Request() req) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    const data = await this.orderService.getOrderById(orderId, memberId);
    if (!data) {
      throw new Error("订单不存在");
    }
    return data;
  }

  @ApiOperation({ summary: "订单确认" })
  @Post("confirm")
  async confirmOrder(
    @Request() req,
    @Body() items?: Array<{skuId: number, count: number}>
  ) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    // 如果body为空或不是数组，则尝试从查询参数获取单个商品
    if (!items || !Array.isArray(items) || items.length === 0) {
      const skuId = req.query.skuId;
      const count = req.query.count ? parseInt(req.query.count as any) : 1;
      
      if (skuId) {
        items = [{ skuId: parseInt(skuId), count }];
      } else {
        throw new Error("缺少商品信息");
      }
    }
    
    return await this.orderService.confirmOrder(memberId, items);
  }

  @ApiOperation({ summary: "订单提交" })
  @Post("submit")
  async submitOrder(@Request() req, @Body() orderData: any) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    return await this.orderService.submitOrder(memberId, orderData);
  }

  @ApiOperation({ summary: "订单支付" })
  @Post("payment")
  async payOrder(@Body() paymentData: any, @Request() req) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    const { id, orderSn, ...updateData } = paymentData;
    
    // 检查订单编号是否存在
    if (!orderSn) {
      throw new Error("订单编号不能为空");
    }
    
    return await this.orderService.payOrder(orderSn, updateData, memberId);
  }

  @ApiOperation({ summary: "取消订单" })
  @Put("cancel")
  async cancelOrder(@Query("id") orderId: string, @Request() req) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    return await this.orderService.cancelOrder(orderId, memberId);
  }

  @ApiOperation({ summary: "删除订单" })
  @Delete(":orderId")
  async deleteOrder(@Param("orderId") orderId: string, @Request() req) {
    // 从认证信息中获取会员ID
    const memberId = req.user?.memberId;
    if (!memberId) {
      throw new Error("用户未登录");
    }
    
    return await this.orderService.deleteOrder(orderId, memberId);
  }
}
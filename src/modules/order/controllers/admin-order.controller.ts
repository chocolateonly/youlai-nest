import { Controller, Get, Put, Delete, Query, Param, Request } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { OrderService } from "../services/order.service";

@ApiTags("管理端订单接口")
@Controller("mall-oms/api/v1/orders")
export class AdminOrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({ summary: "获取订单分页列表（管理端）" })
  @Get()
  async getOrderPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("orderSn") orderSn?: string,
    @Query("status") status?: number,
    @Query("memberId") memberId?: number,
    @Query("source") source?: number,
    @Request() req?
  ) {
    return await this.orderService.getAdminOrderPage(pageNum, pageSize, { orderSn, status, memberId, source });
  }

  @ApiOperation({ summary: "获取订单详情（管理端）" })
  @Get(":orderId")
  async getOrderDetail(@Param("orderId") orderId: string, @Request() req) {
    const data = await this.orderService.getOrderById(orderId, null); // 管理员不需要会员ID过滤
    if (!data) {
      throw new Error("订单不存在");
    }
    return data;
  }

  @ApiOperation({ summary: "订单发货（管理端）" })
  @Put(":orderId/deliver")
  async deliverOrder(@Param("orderId") orderId: string, @Query("deliveryCompany") deliveryCompany: string, @Query("deliverySn") deliverySn: string) {
    return await this.orderService.deliverOrder(orderId, deliveryCompany, deliverySn);
  }

  @ApiOperation({ summary: "关闭订单（管理端）" })
  @Put(":orderId/close")
  async closeOrder(@Param("orderId") orderId: string) {
    return await this.orderService.closeOrder(orderId);
  }

  @ApiOperation({ summary: "删除订单（管理端）" })
  @Delete(":orderId")
  async deleteOrder(@Param("orderId") orderId: string) {
    return await this.orderService.deleteOrder(orderId, null); // 管理员不需要会员ID过滤
  }
}
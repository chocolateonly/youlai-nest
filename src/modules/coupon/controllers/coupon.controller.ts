import { Controller, Get, Post, Put, Delete, Query, Body, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CouponService } from "../services/coupon.service";

@ApiTags("优惠券接口")
@Controller("mall-sms/api/v1/coupons")
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @ApiOperation({ summary: "获取优惠券分页列表" })
  @Get("page")
  async getCouponPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("keywords") keywords?: string
  ) {
    return {
      code: "00000",
      data: await this.couponService.getCouponPage(pageNum, pageSize, keywords),
      msg: "一切ok"
    };
  }

  @ApiOperation({ summary: "获取优惠券表单数据" })
  @Get(":id/form_data")
  async getCouponFormData(@Param("id") id: number) {
    try {
      const data = await this.couponService.getCouponById(id);
      if (!data) {
        return {
          code: "B0001",
          data: null,
          msg: "优惠券不存在"
        };
      }
      return {
        code: "00000",
        data,
        msg: "一切ok"
      };
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "获取优惠券详情" })
  @Get(":id")
  async getCouponDetail(@Param("id") id: number) {
    try {
      const data = await this.couponService.getCouponById(id);
      if (!data) {
        return {
          code: "B0001",
          data: null,
          msg: "优惠券不存在"
        };
      }
      return {
        code: "00000",
        data,
        msg: "一切ok"
      };
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "添加优惠券" })
  @Post()
  async createCoupon(@Body() couponData: any) {
    try {
      const data = await this.couponService.createCoupon(couponData);
      return {
        code: "00000",
        data,
        msg: "一切ok"
      };
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "修改优惠券" })
  @Put(":id")
  async updateCoupon(@Param("id") id: number, @Body() couponData: any) {
    try {
      const data = await this.couponService.updateCoupon(id, couponData);
      return {
        code: "00000",
        data,
        msg: "一切ok"
      };
    } catch (error) {
      return {
        code: "B0001",
        data: null,
        msg: error.message
      };
    }
  }

  @ApiOperation({ summary: "删除优惠券" })
  @Delete(":ids")
  async deleteCoupons(@Param("ids") ids: string) {
    try {
      await this.couponService.deleteCoupons(ids);
      return {
        code: "00000",
        data: true,
        msg: "一切ok"
      };
    } catch (error) {
      return {
        code: "B0001",
        data: false,
        msg: error.message
      };
    }
  }
}
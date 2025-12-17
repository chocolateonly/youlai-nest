import { Controller, Get, Post, Put, Delete, Query, Body, Param, Request, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MemberService } from "../services/member.service";
import { AuthGuard } from "@nestjs/passport";

@ApiTags("APP-会员地址接口")
@Controller("mall-ums/app-api/v1/addresses")
@UseGuards(AuthGuard('member-jwt'))
export class AppAddressController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({ summary: "获取会员地址列表" })
  @Get()
  async list(@Query("memberId") memberId: number, @Request() req) {
    // 从JWT中获取当前会员ID
    const currentMemberId = req.user?.memberId;
    
    // 如果没有传memberId参数，则使用当前登录会员的ID
    const targetMemberId = memberId || currentMemberId;
    
    if (!targetMemberId) {
      throw new Error("会员ID不能为空");
    }

    const addresses = await this.memberService.getAddressList(targetMemberId);
    return addresses;
  }

  @ApiOperation({ summary: "新增地址" })
  @Post()
  async add(@Body() addressData: any, @Request() req) {
    const currentMemberId = req.user?.memberId;
    
    if (!currentMemberId) {
      throw new Error("会员未登录");
    }

    const data = await this.memberService.createAddress({
      ...addressData,
      memberId: currentMemberId
    });
    return data;
  }

  @ApiOperation({ summary: "修改地址" })
  @Put(":id")
  async update(@Param("id") id: number, @Body() addressData: any, @Request() req) {
    const currentMemberId = req.user?.memberId;
    
    if (!currentMemberId) {
      throw new Error("会员未登录");
    }

    const data = await this.memberService.updateAddress(id, addressData, currentMemberId);
    return data;
  }

  @ApiOperation({ summary: "删除地址" })
  @Delete(":id")
  async delete(@Param("id") id: number, @Request() req) {
    const currentMemberId = req.user?.memberId;
    
    if (!currentMemberId) {
      throw new Error("会员未登录");
    }

    const result = await this.memberService.deleteAddress(id, currentMemberId);
    return result;
  }
}
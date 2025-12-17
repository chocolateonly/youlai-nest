import { Controller, Get, Post, Put, Query, Body, Param, Request, UseInterceptors, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MemberService } from "../services/member.service";
import { ResponseInterceptor } from "../../../common/interceptors/response.interceptor";
import { AuthGuard } from "@nestjs/passport";
import { BusinessException } from "../../../common/exceptions/business.exception";
import { ErrorCode } from "../../../common/enums/error-code.enum";

@ApiTags("APP-会员接口")
@Controller("mall-ums/app-api/v1/members")
@UseGuards(AuthGuard('member-jwt'))
export class AppMemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({ summary: "获取当前登录会员信息" })
  @Get("me")
  async getCurrentMember(@Request() req) {
    // 从请求中获取会员ID（由JWT认证中间件解析）
    const memberId = req.user?.memberId;
    
    if (!memberId) {
      throw new BusinessException(ErrorCode.ACCESS_TOKEN_INVALID);
    }

    const data = await this.memberService.getMemberById(memberId);
    if (!data) {
      throw new BusinessException(ErrorCode.USER_NOT_FOUND);
    }
    
    // 清除敏感信息
    const { openid, sessionKey, ...safeMemberInfo } = data;
    
    // 确保数值类型正确
    return {
      ...safeMemberInfo,
      id: String(safeMemberInfo.id),
      balance: String(safeMemberInfo.balance),
      point: Number(safeMemberInfo.point),
      gender: Number(safeMemberInfo.gender),
      status: Number(safeMemberInfo.status),
      deleted: Number(safeMemberInfo.deleted)
    };
  }

  @ApiOperation({ summary: "添加会员（注册）" })
  @Post()
  async createMember(@Body() memberData: any) {
    try {
      const data = await this.memberService.createMember(memberData);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "修改会员信息" })
  @Put(":id")
  async updateMember(@Param("id") id: number, @Body() memberData: any) {
    try {
      const data = await this.memberService.updateMember(id, memberData);
      return data;
    } catch (error) {
      throw error;
    }
  }
}
import { Controller, Get, Post, Put, Query, Body, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MemberService } from "../services/member.service";

@ApiTags("会员接口")
@Controller("mall-ums/api/v1/members")
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({ summary: "获取会员分页列表" })
  @Get()
  async getMemberPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("nickName") nickName?: string
  ) {
    return await this.memberService.getMemberPage(pageNum, pageSize, nickName);
  }

  @ApiOperation({ summary: "获取会员详情" })
  @Get(":id")
  async getMemberDetail(@Param("id") id: number) {
    const data = await this.memberService.getMemberById(id);
    if (!data) {
      throw new Error("会员不存在");
    }
    return data;
  }

  @ApiOperation({ summary: "添加会员" })
  @Post()
  async createMember(@Body() memberData: any) {
    return await this.memberService.createMember(memberData);
  }

  @ApiOperation({ summary: "修改会员" })
  @Put(":id")
  async updateMember(@Param("id") id: number, @Body() memberData: any) {
    return await this.memberService.updateMember(id, memberData);
  }
}
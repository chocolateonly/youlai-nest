import { Controller, Get, Post, Query, Body, ParseIntPipe } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { AttributeService } from "../services/attribute.service";

@ApiTags("商品属性接口")
@Controller("mall-pms/api/v1/attributes")
export class AttributeController {
  constructor(private readonly attributeService: AttributeService) {}

  @ApiOperation({ summary: "获取商品属性列表" })
  @Get()
  async getAttributeList(
    @Query("categoryId", ParseIntPipe) categoryId: number,
    @Query("type", ParseIntPipe) type: number
  ) {
    return await this.attributeService.getAttributeList(categoryId, type);
  }

  @ApiOperation({ summary: "批量修改商品属性" })
  @Post("batch")
  async saveAttributeBatch(@Body() data: any) {
    try {
      const { categoryId, type, attributes } = data;
      const categoryIdNum = parseInt(categoryId);
      const typeNum = parseInt(type);
      
      if (isNaN(categoryIdNum) || isNaN(typeNum)) {
        throw new Error("参数错误");
      }
      
      await this.attributeService.saveAttributeBatch(categoryIdNum, typeNum, attributes);
      return true;
    } catch (error) {
      throw error;
    }
  }
}
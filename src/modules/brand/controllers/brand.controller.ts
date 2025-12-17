import { Controller, Get, Post, Put, Delete, Query, Body, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { BrandService } from "../services/brand.service";

@ApiTags("品牌接口")
@Controller("mall-pms/api/v1/brands")
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @ApiOperation({ summary: "获取品牌分页列表" })
  @Get("page")
  async getBrandPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("keywords") keywords?: string
  ) {
    return await this.brandService.getBrandPage(pageNum, pageSize, keywords);
  }

  @ApiOperation({ summary: "获取品牌列表" })
  @Get()
  async getBrandList(@Query("status") status?: number) {
    // 为了保持与前端API调用的兼容性，忽略status参数
    return await this.brandService.getBrandList();
  }

  @ApiOperation({ summary: "获取品牌详情" })
  @Get(":id")
  async getBrandDetail(@Param("id") id: number) {
    try {
      const data = await this.brandService.getBrandDetail(id);
      if (!data) {
        throw new Error("品牌不存在");
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "添加品牌" })
  @Post()
  async createBrand(@Body() brandData: any) {
    try {
      const data = await this.brandService.createBrand(brandData);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "修改品牌" })
  @Put(":id")
  async updateBrand(@Param("id") id: number, @Body() brandData: any) {
    try {
      const data = await this.brandService.updateBrand(id, brandData);
      if (!data) {
        throw new Error("品牌不存在");
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "删除品牌" })
  @Delete(":ids")
  async deleteBrand(@Param("ids") ids: string) {
    try {
      await this.brandService.deleteBrand(ids);
      return true;
    } catch (error) {
      throw error;
    }
  }
}
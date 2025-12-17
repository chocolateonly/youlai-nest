import { Controller, Get, Post, Put, Delete, Query, Body, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ProductService } from "./product.service";

@ApiTags("商品接口")
@Controller("mall-pms/api/v1/spu")
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiOperation({ summary: "获取商品分页列表" })
  @Get("page")
  async getProductPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("keywords") keywords?: string,
    @Query("categoryId") categoryId?: number
  ) {
    return await this.productService.getProductPage(pageNum, pageSize, keywords, categoryId);
  }

  @ApiOperation({ summary: "获取商品详情" })
  @Get(":id/detail")
  async getProductDetail(@Param("id") id: number) {
    try {
      const data = await this.productService.getProductDetail(id);
      if (!data) {
        throw new Error("商品不存在");
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "添加商品" })
  @Post()
  async createProduct(@Body() productData: any) {
    try {
      const data = await this.productService.createProduct(productData);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "修改商品" })
  @Put(":id")
  async updateProduct(@Param("id") id: number, @Body() productData: any) {
    try {
      const data = await this.productService.updateProduct(id, productData);
      if (!data) {
        throw new Error("商品不存在");
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({ summary: "删除商品" })
  @Delete(":ids")
  async deleteProduct(@Param("ids") ids: string) {
    try {
      await this.productService.deleteProduct(ids);
      return true;
    } catch (error) {
      throw error;
    }
  }
}

import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ProductService } from "../product.service";
import { ResponseInterceptor } from "../../../common/interceptors/response.interceptor";

@ApiTags("APP-商品接口")
@Controller("mall-pms/app-api/v1/spu")
export class AppProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiOperation({ summary: "获取秒杀商品列表" })
  @Get("seckilling")
  async listSeckillingSpu() {
    try {
      const data = await this.productService.listSeckillingSpu();
      return data;
    } catch (error) {
      throw error;
    }
  }
  
  @ApiOperation({ summary: "获取商品分页列表" })
  @Get("pages")
  async getProductPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("keywords") keywords?: string,
    @Query("categoryId") categoryId?: number
  ) {
    return await this.productService.getProductPage(pageNum, pageSize, keywords, categoryId);
  }
  
  @ApiOperation({ summary: "获取商品详情" })
  @Get(":id")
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
}
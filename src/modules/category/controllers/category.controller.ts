import { Controller, Get, Post, Put, Patch, Delete, Query, Body, Param, Logger, HttpException, HttpStatus } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CategoryService } from "../services/category.service";

@ApiTags("商品分类接口")
@Controller("mall-pms/api/v1/categories")
export class CategoryController {
  private readonly logger = new Logger(CategoryController.name);

  constructor(private readonly categoryService: CategoryService) {}

  @ApiOperation({ summary: "获取商品分类列表" })
  @Get()
  async getCategoryList(
    @Query("keywords") keywords?: string,
    @Query("status") status?: number
  ) {
    this.logger.log(`Received request with keywords: ${keywords}, status: ${status}`);
    const categories = await this.categoryService.getCategoryList(keywords, status);
    this.logger.log(`Retrieved ${categories.length} categories from service`);
    
    // 如果没有特定的过滤条件，则构建完整的树状结构
    let resultData = categories;
    if (!keywords && status === undefined) {
      this.logger.log("Building category tree");
      const treeData = this.categoryService.buildCategoryTree(categories);
      this.logger.log(`Built tree with ${treeData.length} root nodes`);
      resultData = treeData;
    }
    
    return resultData;
  }

  @ApiOperation({ summary: "获取商品分类级联器树形列表" })
  @Get("/options")
  async getCategoryOptions() {
    const categories = await this.categoryService.getCategoryOptions();
    return categories;
  }

  @ApiOperation({ summary: "获取商品分类详情" })
  @Get("/:id")
  async getCategoryDetail(@Param("id") id: number) {
    try {
      // 验证 id 参数是否有效
      if (id === null || id === undefined || isNaN(id)) {
        throw new HttpException('无效的分类ID', HttpStatus.BAD_REQUEST);
      }
      
      const category = await this.categoryService.getCategoryById(id);
      return category;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @ApiOperation({ summary: "添加商品分类" })
  @Post()
  async createCategory(@Body() categoryData: any) {
    try {
      const data = await this.categoryService.createCategory(categoryData);
      return data;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @ApiOperation({ summary: "修改商品分类" })
  @Put(":id")
  async updateCategory(@Param("id") id: number, @Body() categoryData: any) {
    try {
      const data = await this.categoryService.updateCategory(id, categoryData);
      return data;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @ApiOperation({ summary: "删除商品分类" })
  @Delete(":ids")
  async deleteCategory(@Param("ids") ids: string) {
    try {
      await this.categoryService.deleteCategory(ids);
      return true;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @ApiOperation({ summary: "选择性修改商品分类" })
  @Patch(":id")
  async patchCategory(@Param("id") id: number, @Body() categoryData: any) {
    try {
      const data = await this.categoryService.patchCategory(id, categoryData);
      return data;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

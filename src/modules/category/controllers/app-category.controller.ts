import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CategoryService } from "../services/category.service";

@ApiTags("APP-商品分类接口")
@Controller("mall-pms/app-api/v1/categories")
export class AppCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @ApiOperation({ summary: "获取商品分类列表" })
  @Get()
  async getCategoryList(
    @Query("keywords") keywords?: string,
    @Query("status") status?: number,
    @Query("parentId") parentId?: number
  ) {
    // 如果有parentId参数，则查询指定父分类下的子分类
    if (parentId !== undefined) {
      const categories = await this.categoryService.getCategoryListByParentId(parentId);
      return categories;
    }
    
    // 否则按原有逻辑处理
    const categories = await this.categoryService.getCategoryList(keywords, status);
    
    // 如果没有特定的过滤条件，则构建完整的树状结构
    let resultData = categories;
    if (!keywords && status === undefined) {
      const treeData = this.categoryService.buildCategoryTree(categories);
      resultData = treeData;
    }
    
    return resultData;
  }
}
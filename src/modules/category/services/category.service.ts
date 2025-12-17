import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Category } from "../entities/category.entity";

@Injectable()
export class CategoryService {
  private readonly logger = new Logger(CategoryService.name);

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>
  ) {}

  async getCategoryList(keywords?: string, status?: number) {
    try {
      const queryBuilder = this.categoryRepository.createQueryBuilder("category");
      // 移除对deleted字段的过滤，因为数据库中没有该字段

      if (keywords) {
        queryBuilder.andWhere("category.name LIKE :keywords", {
          keywords: `%${keywords}%`,
        });
      }

      // 确保status是一个有效的数字再添加查询条件
      if (status !== undefined && !isNaN(status)) {
        queryBuilder.andWhere("category.visible = :status", { status });
      }

      queryBuilder.orderBy("category.sort", "ASC");
      const result = await queryBuilder.getMany();
      this.logger.log(`getCategoryList result: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error('Error in getCategoryList:', error);
      throw error;
    }
  }
  
  async getCategoryListByParentId(parentId: number) {
    try {
      const queryBuilder = this.categoryRepository.createQueryBuilder("category");
      queryBuilder.where("category.parentId = :parentId", { parentId });
      queryBuilder.andWhere("category.visible = 1"); // 只返回可见的分类
      queryBuilder.orderBy("category.sort", "ASC");
      const result = await queryBuilder.getMany();
      return result;
    } catch (error) {
      this.logger.error('Error in getCategoryListByParentId:', error);
      throw error;
    }
  }

  async getCategoryById(id: number) {
    try {
      // 验证 id 参数是否有效
      if (id === null || id === undefined || isNaN(id)) {
        this.logger.warn(`Invalid category id: ${id}`);
        return null;
      }
      
      const category = await this.categoryRepository.findOne({ where: { id } });
      return category;
    } catch (error) {
      this.logger.error('Error in getCategoryById:', error);
      throw error;
    }
  }

  async getCategoryOptions() {
    const queryBuilder = this.categoryRepository.createQueryBuilder("category");
    queryBuilder.where("category.visible = :visible", { visible: 1 });
    queryBuilder.orderBy("category.sort", "ASC");
    
    const categories = await queryBuilder.getMany();
    return this.buildCategoryTree(categories);
  }

  buildCategoryTree(categories: Category[], parentId: number | string = 0): any[] {
    // 确保 parentId 是数字类型进行比较
    const normalizedParentId = Number(parentId);
    return categories
      .filter(category => Number(category.parentId) === normalizedParentId)
      .map(category => {
        const children = this.buildCategoryTree(categories, category.id);
        // 为了兼容前端 el-cascader-panel 组件，同时提供 value/label 和 id/name 字段
        return {
          value: String(category.id),
          label: category.name,
          id: String(category.id),
          name: category.name,
          parentId: String(category.parentId),
          level: category.level,
          iconUrl: category.icon,
          sort: category.sort,
          visible: category.visible,
          children: children
        };
      });
  }

  async createCategory(categoryData: any) {
    // 处理前端字段到数据库字段的映射
    const processedData = this.processCategoryData(categoryData);
    
    const category = this.categoryRepository.create({
      ...processedData,
      createTime: new Date(),
      updateTime: new Date()
    });

    return await this.categoryRepository.save(category);
  }

  async updateCategory(id: number, categoryData: any) {
    // 处理前端字段到数据库字段的映射
    const processedData = this.processCategoryData(categoryData);
    
    await this.categoryRepository.update(id, {
      ...processedData,
      updateTime: new Date()
    });

    return await this.categoryRepository.findOne({ where: { id } });
  }

  async deleteCategory(ids: string) {
    const idArray = ids.split(",").map(id => parseInt(id, 10));
    
    // 直接物理删除，因为没有deleted字段
    await this.categoryRepository.delete({ id: In(idArray) });
    
    return true;
  }

  async patchCategory(id: number, categoryData: any) {
    // 处理前端字段到数据库字段的映射
    const processedData = this.processCategoryData(categoryData);
    
    await this.categoryRepository.update(id, {
      ...processedData,
      updateTime: new Date()
    });

    return await this.categoryRepository.findOne({ where: { id } });
  }

  /**
   * 处理前端传来的分类数据，将前端字段映射到数据库字段
   * @param categoryData 前端传来的分类数据
   * @returns 处理后的数据，适配数据库实体
   */
  private processCategoryData(categoryData: any) {
    const processedData = { ...categoryData };
    
    // 处理 iconUrl 到 icon 的映射
    if (processedData.iconUrl !== undefined) {
      processedData.icon = processedData.iconUrl;
      delete processedData.iconUrl;
    }
    
    // 移除前端特有的字段，这些字段在数据库实体中不存在
    delete processedData.value;
    delete processedData.label;
    delete processedData.children;
    
    return processedData;
  }
}
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Attribute } from "../entities/attribute.entity";
import { CategoryService } from "../../category/services/category.service";

@Injectable()
export class AttributeService {
  constructor(
    @InjectRepository(Attribute)
    private readonly attributeRepository: Repository<Attribute>,
    private readonly categoryService: CategoryService
  ) {}

  async getAttributeList(categoryId: number, type: number) {
    // 确保参数有效
    if (isNaN(categoryId) || isNaN(type)) {
      return [];
    }
    
    console.log(`查询参数: categoryId=${categoryId}, type=${type}`);
    
    const result = await this.attributeRepository.find({
      where: { categoryId, type }
    });
    
    // 获取分类信息，包括图标
    const categoryList = await this.categoryService.getCategoryList();
    const categoryTree = this.categoryService.buildCategoryTree(categoryList);
    
    let categoryInfo = null;
    
    const findCategory = (categories: any[]): any => {
      for (const category of categories) {
        if (parseInt(category.id) === categoryId) {
          return category;
        }
        if (category.children && category.children.length > 0) {
          const found = findCategory(category.children);
          if (found) {
            return found;
          }
        }
      }
      return null;
    };

    categoryInfo = findCategory(categoryTree);
    
    console.log(`查询结果:`, result);
    return {
      list: result,
      category: {
        id: categoryId,
        iconUrl: categoryInfo ? categoryInfo.iconUrl : ''
      }
    };
  }

  async saveAttributeBatch(categoryId: number, type: number, attributes: any[]) {
    // 先删除原有的属性
    await this.attributeRepository.delete({ categoryId, type });
    
    // 批量插入新的属性
    const newAttributes = attributes.map(attr => {
      const attribute = new Attribute();
      attribute.categoryId = categoryId;
      attribute.type = type;
      attribute.name = attr.name;
      attribute.createTime = new Date();
      attribute.updateTime = new Date();
      return attribute;
    });
    
    if (newAttributes.length > 0) {
      await this.attributeRepository.save(newAttributes);
    }
    
    return true;
  }
}
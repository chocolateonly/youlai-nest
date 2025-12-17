import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In } from "typeorm";
import { Product } from "./entities/product.entity";
import { Sku } from "./entities/sku.entity";
import { Category } from "../category/entities/category.entity";
import { Brand } from "../brand/entities/brand.entity";
import { SpuAttribute } from "./entities/spu-attribute.entity";

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Sku)
    private readonly skuRepository: Repository<Sku>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(SpuAttribute)
    private readonly spuAttributeRepository: Repository<SpuAttribute>
  ) {}

  async getProductPage(pageNum: number, pageSize: number, keywords?: string, categoryId?: number) {
    const queryBuilder = this.productRepository.createQueryBuilder("product");

    if (keywords) {
      queryBuilder.andWhere("product.name LIKE :keywords", {
        keywords: `%${keywords}%`,
      });
    }

    if (categoryId) {
      queryBuilder.andWhere("product.categoryId = :categoryId", { categoryId });
    }

    queryBuilder.orderBy("product.createTime", "DESC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    // 获取分类和品牌信息
    const categoryIds = [...new Set(list.map(item => item.categoryId))];
    const brandIds = [...new Set(list.map(item => item.brandId).filter(id => id))];

    const categories = categoryIds.length > 0 
      ? await this.categoryRepository.findByIds(categoryIds) 
      : [];
    const brands = brandIds.length > 0 
      ? await this.brandRepository.findByIds(brandIds) 
      : [];

    const categoryMap = categories.reduce((map, category) => {
      map[category.id] = category.name;
      return map;
    }, {});

    const brandMap = brands.reduce((map, brand) => {
      map[brand.id] = brand.name;
      return map;
    }, {});

    // 获取商品的SKU列表
    const productIds = list.map(item => item.id);
    const skuList = productIds.length > 0 
      ? await this.skuRepository.find({
          where: {
            spuId: In(productIds)
          }
        })
      : [];

    // 按SPU ID分组SKU
    const skuMap = skuList.reduce((map, sku) => {
      if (!map[sku.spuId]) {
        map[sku.spuId] = [];
      }
      map[sku.spuId].push({
        id: sku.id,
        skuSn: sku.skuSn,
        name: sku.name,
        price: parseFloat(String(sku.price)),
        stock: sku.stock,
        picUrl: sku.picUrl
      });
      return map;
    }, {});

    // 格式化返回数据
    const formattedList = list.map(item => ({
      ...item,
      categoryName: categoryMap[item.categoryId] || '',
      brandName: brandMap[item.brandId] || '',
      skuList: skuMap[item.id] || []
    }));

    return { list: formattedList, total };
  }

  async getProductDetail(id: number) {
    const product = await this.productRepository.findOne({
      where: { id }
    });

    if (!product) {
      return null;
    }

    const skuList = await this.skuRepository.find({
      where: { spuId: id }
    });

    // 获取分类和品牌名称
    const category = await this.categoryRepository.findOne({ where: { id: product.categoryId } });
    const brand = product.brandId ? await this.brandRepository.findOne({ where: { id: product.brandId } }) : null;

    // 获取商品属性和规格列表
    // 创建一个SpuAttribute实体来处理属性和规格

    // 获取属性列表 (type=2)
    const attrList = await this.spuAttributeRepository.find({
      where: { spuId: id, type: 2 }
    });

    // 获取规格列表 (type=1)
    const specList = await this.spuAttributeRepository.find({
      where: { spuId: id, type: 1 }
    });

    // 重新组织规格列表，将相同名称的规格归为一组
    const groupedSpecList: any[] = [];
    const specMap: Record<string, any> = {};
    
    specList.forEach(spec => {
      if (!specMap[spec.name]) {
        specMap[spec.name] = {
          name: spec.name,
          values: []
        };
        groupedSpecList.push(specMap[spec.name]);
      }
      specMap[spec.name].values.push({
        id: spec.attributeId || spec.id,
        value: spec.value,
        picUrl: spec.picUrl
      });
    });

    // 格式化SKU列表，确保价格以分为单位
    const formattedSkuList = skuList.map(sku => ({
      id: sku.id,
      skuSn: sku.skuSn,
      name: sku.name,
      spuId: sku.spuId,
      specIds: sku.specIds,
      price: parseFloat(String(sku.price)), // 保持数据库中的价格值不变
      stock: sku.stock,
      lockedStock: sku.lockedStock,
      picUrl: sku.picUrl,
      createTime: sku.createTime,
      updateTime: sku.updateTime,
      specIdArr: sku.specIds ? sku.specIds.split('|') : []
    }));
    
    return {
      ...product,
      // 确保SPU的价格以分为单位返回给前端
      originPrice: product.originPrice,
      price: product.price,
      categoryName: category?.name || '',
      brandName: brand?.name || '',
      skuList: formattedSkuList,
      attrList,
      specList: groupedSpecList,
      subPicUrls: product.album ? (Array.isArray(product.album) ? product.album : JSON.parse(product.album)) : []
    };
  }

  async getProductDetailBySkuId(skuId: number) {
    // 根据skuId获取sku信息
    const sku = await this.skuRepository.findOne({
      where: { id: skuId }
    });

    if (!sku) {
      return null;
    }

    // 获取SPU信息
    const spu = await this.productRepository.findOne({
      where: { id: sku.spuId }
    });

    if (!spu) {
      return null;
    }

    // 获取分类和品牌名称
    const category = await this.categoryRepository.findOne({ where: { id: spu.categoryId } });
    const brand = spu.brandId ? await this.brandRepository.findOne({ where: { id: spu.brandId } }) : null;

    return {
      sku: {
        id: sku.id,
        skuSn: sku.skuSn,
        name: sku.name,
        spuId: sku.spuId,
        specIds: sku.specIds,
        price: parseFloat(String(sku.price)),
        stock: sku.stock,
        lockedStock: sku.lockedStock,
        picUrl: sku.picUrl
      },
      spu: {
        id: spu.id,
        name: spu.name,
        categoryId: spu.categoryId,
        brandId: spu.brandId,
        originPrice: spu.originPrice,
        price: spu.price,
        sales: spu.sales,
        picUrl: spu.picUrl,
        album: spu.album,
        unit: spu.unit,
        description: spu.description,
        detail: spu.detail,
        status: spu.status
      },
      categoryName: category?.name || '',
      brandName: brand?.name || ''
    };
  }

  async createProduct(productData: any) {
    // 过滤掉不应该保存到数据库的字段
    const { categoryName, brandName, attrList, specList, skuList, subPicUrls, ...saveData } = productData;
    
    // 处理商品相册
    if (subPicUrls && Array.isArray(subPicUrls)) {
      saveData.album = JSON.stringify(subPicUrls);
    }
    
    const product = this.productRepository.create({
      ...saveData,
      createTime: new Date(),
      updateTime: new Date()
    });

    const savedProduct = await this.productRepository.save(product);
    
    const productId = (savedProduct as any).id || savedProduct[0].id;
    
    // 保存商品属性和规格
    // 临时规格ID和持久化数据库得到的规格ID的映射，用于替换SKU临时的规格ID
    const specTempIdIdMap: Record<string, number> = {};
    
    if (attrList || specList) {
      const attributesToSave = [];
      
      // 处理属性列表 (type=2)
      if (attrList && attrList.length > 0) {
        attrList.forEach(attr => {
          attributesToSave.push(
            this.spuAttributeRepository.create({
              spuId: productId,
              attributeId: attr.attributeId || null,
              name: attr.name,
              value: attr.value,
              type: 2, // 属性类型
              picUrl: attr.picUrl || null,
              createTime: new Date(),
              updateTime: new Date()
            })
          );
        });
      }
      
      // 处理规格列表 (type=1)
      if (specList && specList.length > 0) {
        // 检查specList是否已经是分组结构
        if (specList[0].values) {
          // 已经是分组结构
          specList.forEach(specGroup => {
            specGroup.values.forEach((spec: any) => {
              const spuAttribute = this.spuAttributeRepository.create({
                spuId: productId,
                attributeId: (spec.id && !spec.id.startsWith('tid_')) ? spec.id : null,
                name: specGroup.name,
                value: spec.value,
                type: 1, // 规格类型
                picUrl: spec.picUrl || null,
                createTime: new Date(),
                updateTime: new Date()
              });
              
              attributesToSave.push(spuAttribute);
              
              // 如果是临时ID，保存映射关系
              if (spec.id && spec.id.startsWith('tid_')) {
                // 我们将在保存后更新这个映射
                specTempIdIdMap[spec.id] = spuAttribute as any;
              }
            });
          });
        } else {
          // 扁平结构，直接处理
          specList.forEach((spec: any) => {
            // 检查ID是否为临时ID（tid_开头），如果是则不设置attributeId
            const attributeId = spec.id && !spec.id.startsWith('tid_') ? spec.id : null;
            
            const spuAttribute = this.spuAttributeRepository.create({
              spuId: productId,
              attributeId: attributeId,
              name: spec.name,
              value: spec.value,
              type: 1, // 规格类型
              picUrl: spec.picUrl || null,
              createTime: new Date(),
              updateTime: new Date()
            });
            
            attributesToSave.push(spuAttribute);
            
            // 如果是临时ID，保存映射关系
            if (spec.id && spec.id.startsWith('tid_')) {
              // 我们将在保存后更新这个映射
              specTempIdIdMap[spec.id] = spuAttribute as any;
            }
          });
        }
      }
      
      if (attributesToSave.length > 0) {
        const savedAttributes = await this.spuAttributeRepository.save(attributesToSave);
        
        // 更新临时ID映射
        savedAttributes.forEach(attr => {
          if (attr.attributeId === null && (attr as any).id) {
            // 查找对应的临时ID
            Object.keys(specTempIdIdMap).forEach(tempId => {
              if (specTempIdIdMap[tempId] === attr) {
                specTempIdIdMap[tempId] = (attr as any).id;
              }
            });
          }
        });
      }
    }
    
    // 保存SKU信息
    if (skuList && skuList.length > 0) {
      const newSkuList = skuList.map(sku => {
        // 处理规格ID，替换临时ID
        let processedSpecIds = sku.specIds || (sku.specIdArr ? sku.specIdArr.join('|') : '');
        
        if (processedSpecIds) {
          processedSpecIds = processedSpecIds.split('|').map(specId => {
            // 如果是临时ID，需要替换为真实的ID
            if (specId.startsWith('tid_') && specTempIdIdMap[specId]) {
              return specTempIdIdMap[specId].toString();
            }
            return specId;
          }).join('|');
        }
        
        return this.skuRepository.create({
          ...sku,
          spuId: productId,
          specIds: processedSpecIds,
          price: sku.price ? parseFloat(sku.price) : sku.price, // 保持前端传来的分为单位
          createTime: new Date(),
          updateTime: new Date()
        });
      });
      
      await this.skuRepository.save(newSkuList);
    }

    // 返回与详情页面相同格式的数据
    return await this.getProductDetail(productId);
  }

  async updateProduct(id: number, productData: any) {
    const product = await this.productRepository.findOne({
      where: { id }
    });

    if (!product) {
      return null;
    }

    // 过滤掉不应该保存到数据库的字段
    const { categoryName, brandName, attrList, specList, skuList, subPicUrls, ...updateData } = productData;
    
    // 处理商品相册
    if (subPicUrls && Array.isArray(subPicUrls)) {
      updateData.album = JSON.stringify(subPicUrls);
    }
    
    // 处理价格字段，确保以分为单位存储
    if (updateData.originPrice) {
      updateData.originPrice = Math.round(parseFloat(updateData.originPrice));
    }
    if (updateData.price) {
      updateData.price = Math.round(parseFloat(updateData.price));
    }
    
    await this.productRepository.update(id, {
      ...updateData,
      updateTime: new Date()
    });

    // 更新商品属性和规格
    // 临时规格ID和持久化数据库得到的规格ID的映射，用于替换SKU临时的规格ID
    const specTempIdIdMap: Record<string, number> = {};
    
    if (attrList || specList) {
      // 先删除原有的属性和规格
      await this.spuAttributeRepository.delete({ spuId: id });
      
      // 添加新的属性和规格
      const attributesToSave = [];
      
      // 处理属性列表 (type=2)
      if (attrList && attrList.length > 0) {
        attrList.forEach(attr => {
          attributesToSave.push(
            this.spuAttributeRepository.create({
              spuId: id,
              attributeId: attr.attributeId || null,
              name: attr.name,
              value: attr.value,
              type: 2, // 属性类型
              picUrl: attr.picUrl || null,
              createTime: new Date(),
              updateTime: new Date()
            })
          );
        });
      }
      
      // 处理规格列表 (type=1)
      if (specList && specList.length > 0) {
        // 检查specList是否已经是分组结构
        if (specList[0].values) {
          // 已经是分组结构
          specList.forEach(specGroup => {
            specGroup.values.forEach((spec: any) => {
              const spuAttribute = this.spuAttributeRepository.create({
                spuId: id,
                attributeId: (spec.id && !spec.id.startsWith('tid_')) ? spec.id : null,
                name: specGroup.name,
                value: spec.value,
                type: 1, // 规格类型
                picUrl: spec.picUrl || null,
                createTime: new Date(),
                updateTime: new Date()
              });
              
              attributesToSave.push(spuAttribute);
              
              // 如果是临时ID，保存映射关系
              if (spec.id && spec.id.startsWith('tid_')) {
                // 我们将在保存后更新这个映射
                specTempIdIdMap[spec.id] = spuAttribute as any;
              }
            });
          });
        } else {
          // 扁平结构，直接处理
          specList.forEach((spec: any) => {
            // 检查ID是否为临时ID（tid_开头），如果是则不设置attributeId
            const attributeId = spec.id && !spec.id.startsWith('tid_') ? spec.id : null;
            
            const spuAttribute = this.spuAttributeRepository.create({
              spuId: id,
              attributeId: attributeId,
              name: spec.name,
              value: spec.value,
              type: 1, // 规格类型
              picUrl: spec.picUrl || null,
              createTime: new Date(),
              updateTime: new Date()
            });
            
            attributesToSave.push(spuAttribute);
            
            // 如果是临时ID，保存映射关系
            if (spec.id && spec.id.startsWith('tid_')) {
              // 我们将在保存后更新这个映射
              specTempIdIdMap[spec.id] = spuAttribute as any;
            }
          });
        }
      }
      
      if (attributesToSave.length > 0) {
        const savedAttributes = await this.spuAttributeRepository.save(attributesToSave);
        
        // 更新临时ID映射
        savedAttributes.forEach(attr => {
          if (attr.attributeId === null && (attr as any).id) {
            // 查找对应的临时ID
            Object.keys(specTempIdIdMap).forEach(tempId => {
              if (specTempIdIdMap[tempId] === attr) {
                specTempIdIdMap[tempId] = (attr as any).id;
              }
            });
          }
        });
      }
    }

    // 更新SKU信息
    if (skuList && skuList.length > 0) {
      // 先删除原有的SKU
      await this.skuRepository.delete({ spuId: id });

      // 添加新的SKU
      const newSkuList = skuList.map(sku => {
        // 处理规格ID，替换临时ID
        let processedSpecIds = sku.specIds || (sku.specIdArr ? sku.specIdArr.join('|') : '');
        
        if (processedSpecIds) {
          processedSpecIds = processedSpecIds.split('|').map(specId => {
            // 如果是临时ID，需要替换为真实的ID
            if (specId.startsWith('tid_') && specTempIdIdMap[specId]) {
              return specTempIdIdMap[specId].toString();
            }
            return specId;
          }).join('|');
        }
        
        return this.skuRepository.create({
          ...sku,
          spuId: id,
          specIds: processedSpecIds,
          createTime: new Date(),
          updateTime: new Date()
        });
      });
      
      await this.skuRepository.save(newSkuList);
    }

    return await this.productRepository.findOne({ where: { id } });
  }

  async deleteProduct(ids: string) {
    const idArray = ids.split(",").map(id => parseInt(id, 10));
    
    // 删除商品
    await this.productRepository.delete({ id: In(idArray) });
    
    // 同时删除相关SKU
    await this.skuRepository.delete({ spuId: In(idArray) });
    
    return true;
  }

  async listSeckillingSpu() {
    // 获取一些示例秒杀商品
    const products = await this.productRepository.find({
      where: {
        status: 1  // 只获取上架的商品
      },
      order: {
        sales: 'DESC'  // 按销量排序
      },
      take: 10  // 获取前10个商品作为秒杀商品
    });

    // 转换为秒杀商品视图对象
    return products.map(product => ({
      id: product.id,
      name: product.name,
      price: product.price,  // 价格已经是以分为单位存储
      picUrl: product.picUrl
    }));
  }
}
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Not } from "typeorm";
import { SysDict } from "./entities/sys-dict.entity";
import { SysDictItem } from "./entities/sys-dict-item.entity";
import { SysDictType } from "./entities/sys-dict-type.entity";
import { BusinessException } from "../../common/exceptions/business.exception";
import { DictFormDto } from "./dto/create-dict.dto";
import { UpdateDictDto } from "./dto/update-dict.dto";
import { CreateDictItemDto } from "./dto/create-dict-item.dto";
import { UpdateDictItemDto } from "./dto/update-dict-item.dto";
import { CreateDictTypeDto, UpdateDictTypeDto } from "./dto/create-dict-type.dto";

/**
 * 字典服务
 */
@Injectable()
export class DictService {
  constructor(
    @InjectRepository(SysDict)
    private readonly dictRepository: Repository<SysDict>,
    @InjectRepository(SysDictItem)
    private readonly dictItemRepository: Repository<SysDictItem>,
    @InjectRepository(SysDictType)
    private readonly dictTypeRepository: Repository<SysDictType>
  ) {}

  /**
   * 字典分页列表
   */
  async getDictPage(pageNum: number, pageSize: number, keywords: string) {
    const queryBuilder = this.dictRepository.createQueryBuilder("dict");

    if (keywords) {
      queryBuilder.andWhere("(dict.name LIKE :keywords OR dict.typeCode LIKE :keywords)", {
        keywords: `%${keywords}%`,
      });
    }

    const [dicts, total] = await queryBuilder
      .select(["dict.id", "dict.name", "dict.typeCode", "dict.status"])
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .orderBy("dict.createTime", "DESC")
      .getManyAndCount();

    return { list: dicts, total };
  }

  /**
   * 创建字典
   */
  async createDict(dictFormDto: DictFormDto) {
    const { typeCode, name, value, sort, status, defaulted, remark } = dictFormDto;

    const existDict = await this.dictRepository.findOne({
      where: { typeCode },
    });

    if (existDict) {
      throw new BusinessException("字典已存在");
    }

    const dict = this.dictRepository.create({
      typeCode,
      name,
      value,
      sort,
      status,
      defaulted,
      remark,
    });

    return await this.dictRepository.save(dict);
  }

  /**
   * 获取字典表单
   */
  async getDictForm(id: number) {
    const dict = await this.dictRepository.findOne({
      where: { id },
    });

    if (!dict) {
      throw new BusinessException("字典不存在");
    }

    return {
      id: dict.id,
      name: dict.name,
      typeCode: dict.typeCode,
      value: dict.value,
      sort: dict.sort,
      status: dict.status,
      defaulted: dict.defaulted,
      remark: dict.remark,
    };
  }

  /**
   * 更新字典
   */
  async updateDict(id: number, updateDictDto: UpdateDictDto) {
    const dict = await this.dictRepository.findOne({
      where: { id },
    });

    if (!dict) {
      throw new BusinessException("字典不存在");
    }

    await this.dictRepository.update(id, updateDictDto);
    return true;
  }

  /**
   * 删除字典
   */
  async deleteDict(id: number) {
    const dict = await this.dictRepository.findOne({
      where: { id },
    });

    if (!dict) {
      throw new BusinessException("字典不存在");
    }

    await this.dictRepository.delete(id);
    return true;
  }

  //---------------------------------------------------
  // 字典类型相关接口
  //---------------------------------------------------

  /**
   * 字典类型分页列表
   */
  async getDictTypePage(pageNum: number, pageSize: number, keywords: string) {
    const queryBuilder = this.dictTypeRepository.createQueryBuilder("dictType");

    if (keywords) {
      queryBuilder.andWhere("(dictType.name LIKE :keywords OR dictType.code LIKE :keywords)", {
        keywords: `%${keywords}%`,
      });
    }

    const [dictTypes, total] = await queryBuilder
      .select(["dictType.id", "dictType.name", "dictType.code", "dictType.status"])
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .orderBy("dictType.createTime", "DESC")
      .getManyAndCount();

    return { list: dictTypes, total };
  }

  /**
   * 创建字典类型
   */
  async createDictType(createDictTypeDto: CreateDictTypeDto) {
    const { code, name, status, remark } = createDictTypeDto;

    const existDictType = await this.dictTypeRepository.findOne({
      where: { code },
    });

    if (existDictType) {
      throw new BusinessException("字典类型已存在");
    }

    const dictType = this.dictTypeRepository.create({
      code,
      name,
      status,
      remark,
    });

    return await this.dictTypeRepository.save(dictType);
  }

  /**
   * 获取字典类型表单
   */
  async getDictTypeForm(id: number) {
    const dictType = await this.dictTypeRepository.findOne({
      where: { id },
    });

    if (!dictType) {
      throw new BusinessException("字典类型不存在");
    }

    return {
      id: dictType.id,
      name: dictType.name,
      code: dictType.code,
      status: dictType.status,
      remark: dictType.remark,
    };
  }

  /**
   * 更新字典类型
   */
  async updateDictType(id: number, updateDictTypeDto: UpdateDictTypeDto) {
    const dictType = await this.dictTypeRepository.findOne({
      where: { id },
    });

    if (!dictType) {
      throw new BusinessException("字典类型不存在");
    }

    await this.dictTypeRepository.update(id, updateDictTypeDto);
    return true;
  }

  /**
   * 删除字典类型
   */
  async deleteDictType(id: number) {
    const dictType = await this.dictTypeRepository.findOne({
      where: { id },
    });

    if (!dictType) {
      throw new BusinessException("字典类型不存在");
    }

    await this.dictTypeRepository.delete(id);
    return true;
  }

  //---------------------------------------------------
  // 字典项相关接口
  //---------------------------------------------------

  /**
   * 字典数据分页列表
   */
  async getDictItemPage(pageNum: number, pageSize: number, dictCode: string, keywords?: string) {
    const queryBuilder = this.dictItemRepository.createQueryBuilder("item");
    queryBuilder.where("item.dictCode = :dictCode", { dictCode });

    if (keywords) {
      queryBuilder.andWhere("(item.label LIKE :keywords OR item.value LIKE :keywords)", {
        keywords: `%${keywords}%`,
      });
    }

    const [items, total] = await queryBuilder
      .select([
        "item.id",
        "item.dictCode",
        "item.label",
        "item.value",
        "item.sort",
        "item.status",
        "item.tagType",
      ])
      .orderBy("item.sort", "ASC")
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list: items, total };
  }

  /**
   * 字典项列表
   */
  async getDictItems(dictCode: string) {
    const items = await this.dictItemRepository.find({
      where: {
        dictCode,
      },
      order: {
        sort: "ASC",
      },
      select: ["label", "value", "tagType"],
    });

    return items;
  }

  /**
   * 创建字典项
   */
  async createDictItem(createDictItemDto: CreateDictItemDto) {
    const { dictCode, label, value, sort, status, defaulted, tagType } = createDictItemDto;

    // 检查字典是否存在
    const dict = await this.dictRepository.findOne({
      where: { typeCode: dictCode },
    });

    if (!dict) {
      throw new BusinessException("字典不存在");
    }

    // 检查值是否已存在
    const existItem = await this.dictItemRepository.findOne({
      where: { dictCode, value },
    });

    if (existItem) {
      throw new BusinessException(`字典项值 "${value}" 已存在`);
    }

    // 创建新的字典项
    const dictItem = this.dictItemRepository.create({
      dictCode,
      label,
      value,
      sort,
      status,
      defaulted: defaulted || 0,
      tagType,
    });

    const savedItem = await this.dictItemRepository.save(dictItem);

    return {
      id: savedItem.id,
      dictCode,
      label: savedItem.label,
      value: savedItem.value,
      sort: savedItem.sort,
      status: savedItem.status,
      defaulted: savedItem.defaulted,
      tagType: savedItem.tagType,
    };
  }

  /**
   * 字典项表单数据
   */
  async getDictItemForm(id: number) {
    const dictItem = await this.dictItemRepository.findOne({
      where: { id },
    });

    if (!dictItem) {
      throw new BusinessException("字典项不存在");
    }

    return {
      id: dictItem.id,
      dictCode: dictItem.dictCode,
      label: dictItem.label,
      value: dictItem.value,
      sort: dictItem.sort,
      status: dictItem.status,
      defaulted: dictItem.defaulted,
    };
  }

  /**
   * 更新字典项
   */
  async updateDictItem(id: number, updateData: UpdateDictItemDto) {
    const dictItem = await this.dictItemRepository.findOne({
      where: { id },
    });

    if (!dictItem) {
      throw new BusinessException("字典项不存在");
    }

    // 检查值是否已存在
    if (updateData.value) {
      const existItem = await this.dictItemRepository.findOne({
        where: {
          dictCode: dictItem.dictCode,
          value: updateData.value,
          id: Not(id),
        },
      });

      if (existItem) {
        throw new BusinessException(`字典项值 "${updateData.value}" 已存在`);
      }
    }

    await this.dictItemRepository.update(id, updateData);
    return true;
  }

  /**
   * 删除字典项
   */
  async deleteDictItems(id: number) {
    const dictItem = await this.dictItemRepository.findOne({
      where: { id },
    });

    if (!dictItem) {
      throw new BusinessException("字典项不存在");
    }

    await this.dictItemRepository.delete(id);
    return true;
  }
}
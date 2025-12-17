import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Put,
} from "@nestjs/common";
import { DictService } from "./dict.service";
import { CreateDictTypeDto, UpdateDictTypeDto } from "./dto/create-dict-type.dto";
import { CreateDictItemDto } from "./dto/create-dict-item.dto";
import { UpdateDictItemDto } from "./dto/update-dict-item.dto";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { IsCreateBy, IsUpdateBy } from "../../common/decorators/public.decorator";

@ApiTags("06.字典接口-类型管理")
@Controller("youlai-system/api/v1/dict/types")
export class DictTypeController {
  constructor(private readonly dictService: DictService) {}

  @ApiOperation({ summary: "字典类型分页列表" })
  @Get("page")
  async getDictTypePage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Query("keywords") keywords?: string
  ) {
    return await this.dictService.getDictTypePage(pageNum, pageSize, keywords);
  }

  @ApiOperation({ summary: "创建字典类型" })
  @IsCreateBy()
  @Post()
  async createDictType(@Body() createDictTypeDto: CreateDictTypeDto) {
    return await this.dictService.createDictType(createDictTypeDto);
  }

  @ApiOperation({ summary: "字典类型表单数据" })
  @Get(":id/form")
  async getDictTypeForm(@Param("id") id: number) {
    return await this.dictService.getDictTypeForm(id);
  }

  @ApiOperation({ summary: "修改字典类型" })
  @IsUpdateBy()
  @Put(":id")
  async updateDictType(@Param("id") id: number, @Body() updateDictTypeDto: UpdateDictTypeDto) {
    return await this.dictService.updateDictType(id, updateDictTypeDto);
  }

  @ApiOperation({ summary: "删除字典类型" })
  @IsUpdateBy()
  @Delete(":ids")
  async deleteDictType(@Param("ids") ids: string) {
    const idArray = ids.split(",").map((id) => parseInt(id));
    for (const id of idArray) {
      const success = await this.dictService.deleteDictType(id);
      if (!success) {
        return "操作失败";
      }
    }
    return "操作成功";
  }

  @ApiOperation({ summary: "字典项分页列表" })
  @Get(":typeCode/items/page")
  async getDictItemPage(
    @Query("pageNum") pageNum: number = 1,
    @Query("pageSize") pageSize: number = 10,
    @Param("typeCode") typeCode: string,
    @Query("keywords") keywords?: string
  ) {
    return await this.dictService.getDictItemPage(pageNum, pageSize, typeCode, keywords);
  }

  @ApiOperation({ summary: "字典项列表" })
  @Get(":typeCode/items")
  async getDictItems(@Param("typeCode") typeCode: string) {
    return await this.dictService.getDictItems(typeCode);
  }
  
  @ApiOperation({ summary: "新增字典项" })
  @IsCreateBy()
  @Post(":typeCode/items")
  async createDictItem(
    @Param("typeCode") typeCode: string,
    @Body() createDictItemDto: CreateDictItemDto
  ) {
    createDictItemDto.dictCode = typeCode;
    return await this.dictService.createDictItem(createDictItemDto);
  }

  @ApiOperation({ summary: "字典项表单数据" })
  @Get(":typeCode/items/:itemId/form")
  async getDictItemForm(@Param("itemId") itemId: number) {
    return await this.dictService.getDictItemForm(itemId);
  }

  @ApiOperation({ summary: "更新字典项" })
  @IsUpdateBy()
  @Put(":typeCode/items/:itemId")
  async updateDictItem(
    @Param("itemId") itemId: number,
    @Body() updateDictItemDto: UpdateDictItemDto
  ) {
    return await this.dictService.updateDictItem(itemId, updateDictItemDto);
  }

  @ApiOperation({ summary: "删除字典项" })
  @IsUpdateBy()
  @Delete(":typeCode/items/:itemIds")
  async deleteDictItems(@Param("itemIds") itemIds: string) {
    const idArray = itemIds.split(",").map((id) => parseInt(id));
    for (const id of idArray) {
      await this.dictService.deleteDictItems(id);
    }
    return true;
  }
}
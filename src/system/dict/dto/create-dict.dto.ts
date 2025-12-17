import { IsOptional, IsString, IsNumber, IsIn, IsBoolean } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateDictDto {
  type_code: string;
  name: string;
  value: string;
  sort: number;
  status: number;
  defaulted: number;
  remark: string;
}

/**
 * 字典查询参数 DTO
 */
export class DictPageQueryDto {
  /**
   * 关键字(字典名称/编码)
   */
  @IsOptional()
  @IsString()
  keywords?: string;
  @IsOptional()
  @IsNumber()
  pageNum?: number;

  @IsOptional()
  @IsNumber()
  pageSize?: number;
}

/**
 * 字典分页对象 DTO
 */
export class DictPageVoDto {
  /**
   * 字典ID
   */
  @IsString()
  id: string;

  /**
   * 字典名称
   */
  @IsString()
  name: string;

  /**
   * 字典编码
   */
  @IsString()
  type_code: string;

  /**
   * 字典状态（1-启用，0-禁用）
   */
  @IsIn([0, 1])
  status: number;
}

/**
 * 字典表单 DTO
 */
export class DictFormDto {
  @ApiProperty({ description: "字典类型编码" })
  @IsString()
  typeCode: string;

  @ApiProperty({ description: "字典项名称" })
  @IsString()
  name: string;

  @ApiProperty({ description: "字典项值" })
  @IsString()
  value: string;

  @ApiProperty({ description: "排序" })
  @IsNumber()
  sort: number;

  @ApiProperty({ description: "状态(0:正常;1:禁用)" })
  @IsNumber()
  status: number;

  @ApiProperty({ description: "是否默认(1:是;0:否)" })
  @IsNumber()
  defaulted: number;

  @ApiProperty({ description: "备注" })
  @IsString()
  @IsOptional()
  remark?: string;
}
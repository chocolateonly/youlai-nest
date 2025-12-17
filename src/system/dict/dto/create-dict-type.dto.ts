import { IsOptional, IsString, IsNumber } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 创建字典类型 DTO
 */
export class CreateDictTypeDto {
  @ApiProperty({ description: "字典类型编码" })
  @IsString()
  code: string;

  @ApiProperty({ description: "字典类型名称" })
  @IsString()
  name: string;

  @ApiProperty({ description: "状态(0:正常;1:禁用)" })
  @IsNumber()
  status: number;

  @ApiProperty({ description: "备注" })
  @IsString()
  @IsOptional()
  remark?: string;
}

/**
 * 更新字典类型 DTO
 */
export class UpdateDictTypeDto {
  @ApiProperty({ description: "字典类型ID" })
  @IsNumber()
  @IsOptional()
  id?: number;

  @ApiProperty({ description: "字典类型编码" })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ description: "字典类型名称" })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: "状态(0:正常;1:禁用)" })
  @IsNumber()
  @IsOptional()
  status?: number;

  @ApiProperty({ description: "备注" })
  @IsString()
  @IsOptional()
  remark?: string;
}
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsNumber } from "class-validator";

export class UpdateDictDto {
  @ApiProperty({ description: "字典编码" })
  @IsString()
  @IsOptional()
  dictCode?: string;

  @ApiProperty({ description: "字典名称" })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: "字典项值" })
  @IsString()
  @IsOptional()
  value?: string;

  @ApiProperty({ description: "排序" })
  @IsNumber()
  @IsOptional()
  sort?: number;

  @ApiProperty({ description: "状态(0:正常;1:禁用)" })
  @IsNumber()
  @IsOptional()
  status?: number;

  @ApiProperty({ description: "是否默认(1:是;0:否)" })
  @IsNumber()
  @IsOptional()
  defaulted?: number;

  @ApiProperty({ description: "备注" })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiProperty({ description: "更新人ID" })
  @IsNumber()
  @IsOptional()
  updateBy?: number;
}
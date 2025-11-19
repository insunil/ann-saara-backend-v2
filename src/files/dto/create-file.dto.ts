import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsString, ValidateNested } from 'class-validator';

export class CreateFileDto {
  @IsString()
  @IsNotEmpty()
  filePath!: string;

  @IsString()
  @IsNotEmpty()
  contentType!: string;
}

export class CreateFilesDto {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFileDto)
  files!: CreateFileDto[];
}

export class DeleteFileDto {
  @IsNotEmpty()
  @IsString()
  filePath: string;
}

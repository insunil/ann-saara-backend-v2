import {
  IsEmail,
  IsNotEmpty,
  IsNumberString,
  IsString,
  Length,
} from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsEmail()
  @IsNotEmpty()
  @IsString()
  email!: string;

  @Length(10, 10, { message: 'Mobile number must be 10 digits' })
  @IsNumberString()
  @IsNotEmpty()
  @IsString()
  mobile!: string;

  @IsNotEmpty()
  @IsString()
  @Length(6, 10)
  password!: string;
}

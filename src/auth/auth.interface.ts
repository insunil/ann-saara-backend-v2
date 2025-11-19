import { IsNotEmpty, IsNumberString, IsString, Length } from "class-validator";

export class LoginDto {
  @IsNotEmpty()
  @IsString()
  identifier!: string;

  @IsNotEmpty()
  @IsString()
  password!: string;
}

export class ForgotPasswordDto {
  @IsNotEmpty()
  @IsString()
  @IsNumberString()
  @Length(10, 10, { message: 'Mobile number must be 10 digits' })
  mobile!: string;
}

export class VerifyOtpDto {
  @IsNotEmpty()
  @IsString()
  token!: string;

  @IsNotEmpty()
  @IsNumberString()
  @Length(4, 4, { message: 'OTP must be 4 digits' })
  otp!: string;
}

export class resetPasswordDto {
  @IsNotEmpty()
  @IsString()
  token!: string;

  @IsNotEmpty()
  @IsString()
  password!: string;
}

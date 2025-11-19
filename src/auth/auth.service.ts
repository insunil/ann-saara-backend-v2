import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import { User } from 'src/users/entities/user.entity';
import { TwilioService } from 'src/twilio/twilio.service';
import { CommonService } from 'src/services/common/common.service';
import { ForgotPasswordDto, LoginDto, resetPasswordDto, VerifyOtpDto } from './auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly twilio: TwilioService,
    private readonly commonService: CommonService,
  ) {}
  async login(loginDto: LoginDto) {
    const { identifier, password } = loginDto;
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const isMobile = /^[0-9]{10}$/.test(identifier);

    let user: User | null;
    if (isEmail) {
      user = await this.usersService.findByEmail(identifier);
      if (!user)
        throw new HttpException(
          'User not found with this email',
          HttpStatus.NOT_FOUND,
        );
    } else if (isMobile) {
      user = await this.usersService.findByMobile(identifier);
      if (!user)
        throw new HttpException(
          'User not found with this mobile number',
          HttpStatus.NOT_FOUND,
        );
    } else {
      throw new HttpException(
        'Invalid email or mobile number format',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!user.isActive) {
      throw new HttpException(
        'User account is inactive',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      throw new HttpException('Invalid password', HttpStatus.UNAUTHORIZED);
    const payload = { id: user._id, role: user.role };
    console.log(payload);
    const access_token = this.jwtService.sign(payload);
    return {
      message: 'Login successful',
      access_token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      },
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findByMobile(forgotPasswordDto.mobile);
    if (!user) throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    const otp = this.commonService.generateOtp();

    await this.twilio.sendSms(user.mobile, `Your OTP is ${otp.toString()}`);
    const token = this.jwtService.sign(
      { userId: user._id, otp },
      { expiresIn: '30m' },
    );

    return {
      message: 'OTP sent successfully',
      token,
    };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const payload = this.jwtService.verify(verifyOtpDto.token);
    if (payload.statusCode >= 400) {
      throw new HttpException(
        `Invalid or expired token ${payload.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
    if (payload.otp.toString() !== verifyOtpDto.otp) {
      console.log(
        `Expected OTP: ${payload.otp}, Received OTP: ${verifyOtpDto.otp}`,
      );
      console.log(payload.otp === verifyOtpDto.otp);
      // its type

      throw new HttpException('Invalid OTP', HttpStatus.BAD_REQUEST);
    }

    const resetToken = this.jwtService.sign(
      { userId: payload.userId },
      { expiresIn: '600m' },
    );

    return {
      message: 'OTP verified successfully',
      resetToken,
    };
  }

  async resetPassword(resetPasswordDto: resetPasswordDto) {
    const payload = await this.jwtService.verify(resetPasswordDto.token);

    const user = await this.usersService.findOne(payload.userId);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const hashedPassword = await bcrypt.hash(resetPasswordDto.password, 10);
    await this.usersService.updatePassword(user._id, hashedPassword);

    return { message: 'Password reset successfully' };
  }
}

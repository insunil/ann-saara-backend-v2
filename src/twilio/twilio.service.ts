import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Twilio from 'twilio';

@Injectable()
export class TwilioService {
  private client: Twilio.Twilio;
  private fromNumber: string;

  constructor(private readonly configService: ConfigService) {
    const accountSid = configService.getOrThrow('TWILIO_ACCOUNT_SID');
    const authToken = configService.getOrThrow('TWILIO_AUTH_TOKEN');
    this.fromNumber = configService.getOrThrow('TWILIO_FROM_NUMBER');
    this.client = Twilio(accountSid, authToken);
  }

  async sendSms(to: string, message: string) {
    try {
      to = '+91' + to;
      const response = await this.client.messages.create({
        from: this.fromNumber,
        to,
        body: message,
      });
      return response;
    } catch (error) {
      console.error(error);
      throw new HttpException('Failed to send SMS',HttpStatus.BAD_REQUEST);
    }
  }
}

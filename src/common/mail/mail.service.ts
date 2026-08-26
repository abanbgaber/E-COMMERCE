import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly transporter: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: Number(
        this.configService.get<number>('MAIL_PORT'),
      ),
      secure: false,
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASSWORD'),
      },
      tls:{
        rejectUnauthorized:false
      }
    });
  }

  async sendMail(
    to: string,
    subject: string,
    html: string,
  ): Promise<void> {
    try {
      const info = await this.transporter.sendMail({
        from:
          this.configService.get<string>('MAIL_FROM'),
        to,
        subject,
        html,
      });
      console.log(info)
    } catch (error) {
      console.log(error)
      throw new InternalServerErrorException(
        'Failed to send email',
      );
    }
  }

  async sendOtp(
    email: string,
    otp: string,
  ): Promise<void> {
    console.log('Sending OTP to:', email);
  console.log('OTP:', otp);
    await this.sendMail(
      email,
      'Verify your email',
      
      `<div style="font-family:Arial;padding:20px">
        <h2>Email Verification</h2>

        <p>Your verification code is:</p>

        <h1
        style="
        letter-spacing:8px;
        color:#2563eb;
        ">
        ${otp}
        </h1>

        <p>
        This code expires in
        <strong>10 minutes</strong>.
        </p>

        <p>
        Ignore this email if you didn't request it.
        </p>
      </div>
      ,`
    );
  }

  async sendResetPasswordOtp(
    email: string,
    otp: string,
  ): Promise<void> {
    await this.sendMail(
      email,
      'Reset Password',
      
     ` <div style="font-family:Arial;padding:20px">
        <h2>Reset Password</h2>

        <p>Your OTP is:</p>

        <h1
        style="
        letter-spacing:8px;
        color:#dc2626;
        ">
        ${otp}
        </h1>

        <p>
        This code expires in
        <strong>10 minutes</strong>.
        </p>
      </div>
      ,`
    );
  }

  async sendWelcomeEmail(
    email: string,
    firstName: string,
  ): Promise<void> {
    await this.sendMail(
      email,
      'Welcome',
      `
      <div style="font-family:Arial;padding:20px">
        <h2>
        Welcome ${firstName}
        </h2>

        <p>
        Your account has been created successfully.
        </p>

        <p>
        Thank you for joining us ❤️
        </p>
      </div>
      ,`
    );
  }
}
import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';

import { AuthService } from './auth.service';

import {
  ChangeEmailDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  ReactivateAccountDto,
  RefreshTokenDto,
  ResendVerificationOtpDto,
  ResetPasswordDto,
  SignUpDto,
  VerifyChangeEmailOtpDto,
  VerifyEmailDto,
  VerifyForgotPasswordOtpDto,
  VerifyReactivateAccountDto,
} from './dto/auth.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/bublic.decorator';
import { UserService } from '../user/user.service';
import {
  LoggingInterceptor,
  ResponseInterceptor,
} from '../../common/interceptors/common.interceptors';

@Controller('auth')
//intercepter controller
/*@UseInterceptors(
  LoggingInterceptor,
  ResponseInterceptor
)*/
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Post('signup')
  @UseInterceptors(LoggingInterceptor, ResponseInterceptor)
  @Public()
  signUp(@Body() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @Post('login')
  @Public()
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('verify-email')
  @Public()
  verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return this.authService.verifyEmail(verifyEmailDto);
  }

  @Post('forgot-password')
  @Public()
  forgotPassword(
    @Body()
    forgotPasswordDto: ForgotPasswordDto,
  ) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('verify-forgot-password-otp')
  @Public()
  verifyForgotPasswordOtp(
    @Body()
    verifyForgotPasswordOtpDto: VerifyForgotPasswordOtpDto,
  ) {
    return this.authService.verifyForgotPasswordOtp(
      verifyForgotPasswordOtpDto.email,
      verifyForgotPasswordOtpDto.code,
    );
  }

  @Post('reset-password')
  @Public()
  resetPassword(
    @Body()
    resetPasswordDto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(resetPasswordDto);
  }
  @Post('change-password')
  changePassword(
    @CurrentUser('sub') userId: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(userId, changePasswordDto);
  }

  @Post('logout')
  async logout(@CurrentUser() user: any) {
    return this.authService.logout(user);
  }

  @Post('revoke-all-sessions')
  async revokeAllSessions(@CurrentUser('sub') userId: string) {
    return this.authService.revokeAllSessions(userId);
  }

  @Patch('deactivate')
  async deactivateAccount(@CurrentUser('sub') userId: string) {
    return this.authService.deactivateAccount(userId);
  }

  @Post('refresh-token')
  @Public()
  refreshToken(
    @Body()
    refreshTokenDto: RefreshTokenDto,
  ) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  @Post('reactivate/request')
  @Public()
  async requestAccountActivation(
    @Body() reactivateAccountDto: ReactivateAccountDto,
  ) {
    return this.authService.requestAccountActivation(reactivateAccountDto);
  }

  @Post('reactivate/verify')
  @Public()
  async activateAccount(
    @Body()
    verifyReactivateAccountDto: VerifyReactivateAccountDto,
  ) {
    return this.authService.activateAccount(verifyReactivateAccountDto);
  }

  @Get('google')
  @Public()
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    console.log('🔥 GOOGLE CONTROLLER REACHED');
    return {
      message: 'Google controller works',
    };
  }
  @Get('google/redirect')
  @Public()
  @UseGuards(AuthGuard('google'))
  googleCallback(@CurrentUser() user: any) {
    return this.authService.googleLogin(user);
  }

  @Post('resend-verification-otp')
  @Public()
  resendVerificationOtp(
    @Body()
    resendVerificationOtpDto: ResendVerificationOtpDto,
  ) {
    return this.authService.resendVerificationOtp(resendVerificationOtpDto);
  }

  @Patch('delete-account')
  async deleteAccount(@CurrentUser('sub') userId: string) {
    return this.authService.deleteAccount(userId);
  }

  @Post('change-email')
  changeEmail(
    @CurrentUser('sub') userId: string,
    @Body() changeEmailDto: ChangeEmailDto,
  ) {
    return this.authService.changeEmail(userId, changeEmailDto);
  }

  @Post('verify-change-email-otp')
  verifyChangeEmailOtp(
    @CurrentUser('sub') userId: string,
    @Body()
    verifyChangeEmailOtpDto: VerifyChangeEmailOtpDto,
  ) {
    return this.authService.verifyChangeEmailOtp(
      userId,
      verifyChangeEmailOtpDto,
    );
  }

  @Get('me')
  getCurrentUser(@CurrentUser('sub') userId: string) {
    return this.userService.findById(userId);
  }

  @Get('facebook')
  @Public()
  @UseGuards(AuthGuard('facebook'))
  facebookLogin() {}

  @Get('facebook/callback')
  @Public()
  @UseGuards(AuthGuard('facebook'))
  facebookCallback(@CurrentUser() user: any) {
    return this.authService.facebookLogin(user);
  }
}

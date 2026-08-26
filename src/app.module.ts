import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validationSchema } from './config/env.validation';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import databaseConfig from './config/database.config';
import awsConfig from './config/aws.config';
import jwtConfig from './config/jwt.config';
import appConfig from './config/app.config';
import { MailModule } from './common/mail/mail.module';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard'
import { AwsModule } from './common/aws/aws.module';
import { BrandModule } from './modules/brand/brand.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { OrderModule } from './modules/order/order.module';
import { LoggerMiddleware, RequestIdMiddleware } from './common/middleware/common.middleware';
import { RedisModule } from './common/redis/redis.module';
import { CartModule } from './modules/cart/cart.module';
import { StripeModule } from './stripe/stripe.module';
import { PaymentModule } from './payment/payment.module';
import { PermissionsGuard } from './modules/auth/guards/permission.duard';
//import { LoggingInterceptor, ResponseInterceptor } from './common/interceptors/common.interceptors';
@Module({
  imports: [ MailModule,ConfigModule.forRoot({isGlobal: true, validationSchema,load: [
    databaseConfig,
    jwtConfig,
    awsConfig,
    appConfig
  ],},),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
        
      }),
    }),
    CartModule,
    UserModule,
    AuthModule,
    AwsModule,
    CategoryModule,
    BrandModule,
    ProductModule,
    OrderModule,
    RedisModule.forRootAsync(),
    StripeModule,
    PaymentModule,
  ],

  controllers: [AppController],
  providers: [AppService,{provide:APP_GUARD,useClass:JwtAuthGuard},
    {provide:APP_GUARD,useClass:RolesGuard},
    {
  provide: APP_GUARD,
  useClass: PermissionsGuard,
},
  //intercepter global
  /*{
    provide: APP_INTERCEPTOR,
    useClass: LoggingInterceptor,
  },

  {
    provide: APP_INTERCEPTOR,
    useClass: ResponseInterceptor,
  },*/
  ],
})


export class AppModule {configure(
    consumer: MiddlewareConsumer,
  ) {
    consumer
      .apply(
        RequestIdMiddleware,
        LoggerMiddleware,
      )
      .forRoutes('*');
  }}

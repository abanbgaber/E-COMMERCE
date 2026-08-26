import { HydratedDocument } from 'mongoose';
import { Otp } from './otp.schema';

export type OtpDocument = HydratedDocument<Otp>;

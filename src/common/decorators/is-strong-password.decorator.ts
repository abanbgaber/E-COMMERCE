import {
  registerDecorator,
  ValidationOptions,
} from 'class-validator';

import { IsStrongPassword } from '../validators/is-strong-password.validator';

export function StrongPassword(
  validationOptions?: ValidationOptions,
) {
  return function (
    object: object,
    propertyName: string,
  ) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsStrongPassword,
    });
  };
}
import { registerDecorator, ValidationOptions } from 'class-validator';

import { IsPasswordMatch } from '../validators/is-password.validator';

export function PasswordMatch(
  password: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [password],
      validator: IsPasswordMatch,
    });
  };
}

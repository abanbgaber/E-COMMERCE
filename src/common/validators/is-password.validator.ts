


import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({
  name: 'IsPasswordMatch',
  async: false,
})
export class IsPasswordMatch
  implements ValidatorConstraintInterface
{
  validate(
    value: string,
    args: ValidationArguments,
  ): boolean {
    const relatedField = args.constraints?.[0] as string;

    if (!relatedField) {
      return false;
    }

    const relatedValue = (
      args.object as Record<string, unknown>
    )[relatedField];

    return value === relatedValue;
  }

  defaultMessage(
    args: ValidationArguments,
  ): string {
    const relatedField = args.constraints?.[0] as string;

    return `Password confirmation does not match ${relatedField}.`;
  }
}

export function PasswordMatch(
  relatedField: string,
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
      constraints: [relatedField],
      validator: IsPasswordMatch,
    });
  };
}
/*import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({
  name: 'IsPasswordMatch',
  async: false,
})
export class IsPasswordMatch
  implements ValidatorConstraintInterface
{
  validate(
    value: string,
    args: ValidationArguments,
  ) {
    const relatedField =
      args.constraints[0] as string;

    const relatedValue =
      (args.object as any)[relatedField];

    return value === relatedValue;
  }

  defaultMessage(
    args: ValidationArguments,
  ): string {
    const relatedField =
      args.constraints[0] as string;

    return `Password confirmation does not match ${relatedField}.`;
  }
}

export function PasswordMatch(
  relatedField: string,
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
      constraints: [relatedField],
      validator: IsPasswordMatch,
    });
  };
}*/



/*import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({
  name: 'IsPasswordMatch',
  async: false,
})
export class IsPasswordMatch
  implements ValidatorConstraintInterface
{
  validate(
    confirmPassword: string,
    args: ValidationArguments,
  ): boolean {
    const password = (args.object as any).password;

    return password === confirmPassword;
  }

  defaultMessage(): string {
    return 'Password confirmation does not match password.';
  }
}*/
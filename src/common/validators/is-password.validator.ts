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
export class IsPasswordMatch implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments): boolean {
    const relatedField = args.constraints?.[0] as string;

    if (!relatedField) {
      return false;
    }

    const relatedValue = (args.object as Record<string, unknown>)[relatedField];

    return value === relatedValue;
  }

  defaultMessage(args: ValidationArguments): string {
    const relatedField = args.constraints?.[0] as string;

    return `Password confirmation does not match ${relatedField}.`;
  }
}

export function PasswordMatch(
  relatedField: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [relatedField],
      validator: IsPasswordMatch,
    });
  };
}

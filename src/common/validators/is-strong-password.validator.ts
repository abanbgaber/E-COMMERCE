import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({
  name: 'IsStrongPassword',
  async: false,
})
export class IsStrongPassword
  implements ValidatorConstraintInterface
{
  validate(password: string): boolean {
    if (!password) return false;

    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
      password,
    );
  }

  defaultMessage(): string {
    return 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.';
  }
}
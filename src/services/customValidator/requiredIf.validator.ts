import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

// custom validator you can use like:
// @RequiredIf('discountType', 'buyXGetX', 'giftOnly')
export function RequiredIf(field: string, ...requiredValues: any[]) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'requiredIf',
      target: object.constructor,
      propertyName,
      constraints: [field, requiredValues],
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedField, requiredList] = args.constraints;
          const obj = args.object as any;

          // ✅ Field must be provided when relatedField has one of the required values
          if (requiredList.includes(obj[relatedField])) {
            return value !== undefined && value !== null && value !== '';
          }

          // ✅ Otherwise, skip validation
          return true;
        },
        defaultMessage(args: ValidationArguments) {
          const [relatedField, requiredList] = args.constraints;
          return `${args.property} is required when ${relatedField} is ${requiredList.join(', ')}`;
        },
      },
    });
  };
}

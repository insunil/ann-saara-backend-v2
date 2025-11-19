import { registerDecorator, ValidationArguments } from 'class-validator';
//custom validator you can use
//ExcludedIf(field, value1,value2..)
export function ExcludedIf(field: string, ...excludedValues: any[]) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'excludedIf',
      target: object.constructor,
      propertyName,
      constraints: [field, excludedValues],
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedField, excludedList] = args.constraints;
          const obj = args.object as any;
          if (excludedList.includes(obj[relatedField]) && value != null) {
            return false;
          }
          return true;
        },
        defaultMessage(args: ValidationArguments) {
          const [relatedField, excludedList] = args.constraints;
          return `${args.property} must not be provided when ${relatedField} is ${excludedList.join(', ')}`;
        },
      },
    });
  };
}

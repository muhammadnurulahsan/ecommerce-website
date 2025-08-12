import * as yup from 'yup';
import { get } from '../specific/get';

export const uniqueProperty = (Yup: typeof yup) =>
  Yup.addMethod(Yup.array, 'uniqueProperty', function (propertyPath, message) {
    return this.test('unique', '', function (list) {
      const errors: yup.ValidationError[] = [];

      list?.forEach((item, index) => {
        const propertyValue = get(item, propertyPath);

        if (
          propertyValue &&
          list.filter((i) => get(i, propertyPath) === propertyValue).length > 1
        ) {
          errors.push(
            this.createError({
              path: `${this.path}[${index}].${propertyPath}`,
              message:
                typeof message === 'function'
                  ? message(get(item, propertyPath))
                  : message,
            }),
          );
        }
      });

      if (errors.length > 0) {
        throw new Yup.ValidationError(errors);
      }

      return true;
    });
  });

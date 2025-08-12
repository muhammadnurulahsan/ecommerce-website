import * as yup from 'yup';
import { get } from '../specific/get';

export const atLeastOneProperty = (Yup: typeof yup) =>
  Yup.addMethod(
    Yup.array,
    'atLeastOneProperty',
    function (propertyPath, message) {
      return this.test('atLeastOneProperty', '', function (list) {
        const isAllFalsy = list?.every((item) => {
          return !get(item, propertyPath);
        });

        if (isAllFalsy) {
          throw new Yup.ValidationError(
            this.createError({
              path: `${this.path}[0].${propertyPath}`,
              message,
            }),
          );
        }
        return true;
      });
    },
  );

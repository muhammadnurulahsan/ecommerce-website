import { ReadonlyURLSearchParams } from 'next/navigation';
import queryString, { Stringifiable, StringifiableRecord } from 'query-string';

// This function is too similar to createQueryString,
// maybe we can merge them into one function
export const getNewSearchParams = (
  oldParams: ReadonlyURLSearchParams,
  newParams: Record<string, Stringifiable>,
  pathname?: string,
) => {
  const query: StringifiableRecord = {
    ...Object.fromEntries(oldParams),
    ...newParams,
  };
  let result: string;

  if (pathname) {
    result = queryString.stringifyUrl(
      {
        url: pathname,
        query,
      },
      {
        skipEmptyString: true,
        skipNull: true,
      },
    );
  } else {
    result = queryString.stringify(query, {
      skipEmptyString: true,
      skipNull: true,
    });
  }

  return result;
};

// https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams
export const createQueryString = ({
  name,
  value,
  searchParams,
  multiple,
  pathname,
}: {
  name: string;
  value: string;
  searchParams: ReadonlyURLSearchParams | URLSearchParams;
  pathname?: string;
  multiple?: boolean;
}) => {
  const params = new URLSearchParams(searchParams);

  const actualValues = params.getAll(name);
  const hasValue = actualValues.includes(value);

  if (hasValue) {
    if (multiple) {
      params.delete(name);
      actualValues
        .filter((v) => v !== value)
        .forEach((v) => params.append(name, v));
    } else {
      params.delete(name);
    }
  } else {
    if (multiple) {
      params.append(name, value);
    } else if (!value) {
      params.delete(name);
    } else {
      params.set(name, value);
    }
  }

  let result: string;

  if (pathname) {
    const myPathName = pathname.split('?')[0];
    result = `${myPathName}?${params.toString()}`;
  } else {
    result = params.toString();
  }

  return result;
};

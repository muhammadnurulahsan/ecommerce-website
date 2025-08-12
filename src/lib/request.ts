import { useAuthStore } from '@/hooks/stores/useAuthStore';
import ky, { Options, ResponsePromise } from 'ky';
import { KyInstance } from 'ky/distribution/types/ky';
import { Input } from 'ky/distribution/types/options';

const baseURL = process.env.NEXT_PUBLIC_API_URL;

// interface RequestAPIOptions extends RequestInit {
//   params?: Record<string, any>;
//   accessToken?: string;
//   json?: any;
//   method?: 'POST' | 'GET' | 'PUT' | 'PATCH' | 'OPTIONS' | 'DELETE';
// }

// const getBody = (options: RequestAPIOptions | undefined) => {
//   const returnJson = (json: any) => ({
//     isJson: true,
//     body: JSON.stringify(json),
//   });
//
//   if (options?.json) {
//     return returnJson(options.json);
//   }
//
//   if (options?.body) {
//     if (options.body instanceof FormData) {
//       return {
//         isJson: false,
//         body: options.body,
//       };
//     } else {
//       return returnJson(options.body);
//     }
//   }
// };

class HttpService implements Omit<KyInstance, 'extend' | 'stop' | 'create'> {
  instance: KyInstance;

  constructor(instance: KyInstance) {
    this.instance = instance;
  }

  _cleanUrl(url: Input) {
    if (typeof url === 'string' && url.startsWith('/')) {
      // we remove the first slash so ky doesn't throw
      return url.substring(1);
    }

    return url;
  }

  put(url: Input, options?: Options): ResponsePromise {
    return this.instance.put(this._cleanUrl(url), options);
  }

  post(url: Input, options?: Options): ResponsePromise {
    return this.instance.post(this._cleanUrl(url), options);
  }

  get(url: Input, options?: Options): ResponsePromise {
    return this.instance.get(this._cleanUrl(url), options);
  }

  patch(url: Input, options?: Options): ResponsePromise {
    return this.instance.patch(this._cleanUrl(url), options);
  }

  head(url: Input, options?: Options): ResponsePromise {
    return this.instance.head(this._cleanUrl(url), options);
  }

  delete(url: Input, options?: Options): ResponsePromise {
    return this.instance.delete(this._cleanUrl(url), options);
  }
}

export const requestAPI = new HttpService(
  ky.create({
    prefixUrl: baseURL,
    hooks: {
      beforeRequest: [
        (request) => {
          const state = useAuthStore.getState();
          const accessToken = state.token;

          if (accessToken && !request.headers.get('Authorization')) {
            request.headers.set('Authorization', `Bearer ${accessToken}`);
          }
        },
      ],
    },
  }),
);

// export const requestAPI = async <T>(
//   path: string,
//   options?: RequestAPIOptions,
// ) => {
//   const state = useAuthStore.getState();
//   const accessToken = state.token;
//
//   // using new URL had problems when setting the pathname
//   // because it wasn't taking in coount the already added
//   // query params (it was deleting them)
//   const url = queryString.stringifyUrl({
//     url: baseURL + path,
//     query: options?.params,
//   });
//
//   const data = getBody(options);
//
//   return fetch(url, {
//     ...options,
//     headers: {
//       Authorization: `Bearer ${options?.accessToken || accessToken}`,
//       ...(data?.isJson && {
//         'Content-Type': 'application/json',
//       }),
//       ...options?.headers,
//     },
//     body: data?.body,
//     method: options?.method?.toUpperCase() || 'GET',
//   })
//     .then(async (res) => {
//       const data = (await res.json()) as Promise<T>;
//       if (!res.ok) throw data;
//       return data as T;
//     })
//     .catch((err) => {
//       throw err;
//     });
// };

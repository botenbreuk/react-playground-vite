import type { AxiosResponse } from 'axios';
import { default as queryString, type StringifiableRecord } from 'query-string';
import { api } from './config';
import type { Payload } from './types';

type QueryParams = StringifiableRecord;

/**
 * The plain metadata fields which can accompany a file in a multipart body.
 * `undefined` and `null` values are left out of the request entirely.
 */
export type FormDataFields = Record<
  string,
  string | number | boolean | Blob | undefined | null
>;

export type ToFormDataOptions = {
  fileKey?: string;
};

export async function get<T>(url: string, queryParams?: QueryParams) {
  return (await api.get<T>(buildUrl(url, queryParams))).data;
}

export async function post<T, D = Payload<T>>(url: string, payload: D) {
  return (await api.post<T, AxiosResponse<T>, D>(url, payload)).data;
}

export async function put<T, D = Payload<T>>(url: string, payload: D) {
  return (await api.put<T, AxiosResponse<T>, D>(url, payload)).data;
}

export async function patch<T, D = Payload<T>>(url: string, payload: D) {
  return (await api.patch<T, AxiosResponse<T>, D>(url, payload)).data;
}

export async function remove<T>(url: string) {
  return (await api.delete<T>(url)).data;
}

/**
 * Builds a multipart `FormData` body out of a single file plus a plain object
 * of metadata fields. Pass the result straight to `post`/`put`, axios sets the
 * `multipart/form-data` content type (including the boundary) itself.
 *
 * @example
 * post<StoredFile, FormData>('/files', toFormData(file, { fileType: 'LOGO' }));
 */
export function toFormData(
  file: File,
  fields: FormDataFields = {},
  options: ToFormDataOptions = {}
) {
  const { fileKey = 'file' } = options;
  const formData = new FormData();

  formData.append(fileKey, file, file.name);

  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    formData.append(key, value instanceof Blob ? value : String(value));
  });

  return formData;
}

export async function downloadFile(url: string, queryParams?: QueryParams) {
  const response = await api.get<Blob>(buildUrl(url, queryParams), {
    responseType: 'blob' // important
  });

  const filename = fileNameFrom(String(response.headers['content-disposition'] ?? ''));
  const href = URL.createObjectURL(response.data);

  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(href);
}

/**
 * Reads the file name out of a `Content-Disposition` header. Spring sends a
 * name with a charset twice - `filename="a.pdf"; filename*=UTF-8''a.pdf` - so
 * the RFC 5987 `filename*` form is preferred (it is the one that survives
 * non-ASCII characters) and the quoted `filename` is the fallback. Taking
 * everything after the first `filename=`, as this used to, kept the second
 * parameter as part of the name.
 */
export function fileNameFrom(contentDisposition: string) {
  const extended = /filename\*\s*=\s*[^']*'[^']*'([^;]+)/i.exec(contentDisposition);
  if (extended) {
    try {
      return decodeURIComponent(extended[1].trim());
    } catch {
      // A malformed encoding falls through to the plain parameter.
    }
  }

  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(contentDisposition);

  return plain ? plain[1].trim() : 'download';
}

function buildUrl(url: string, queryParams?: QueryParams): string {
  const params = queryParams
    ? queryString.stringify(queryParams, { skipNull: true, skipEmptyString: true })
    : '';

  if (!params) {
    return url;
  }

  return `${url}${url.includes('?') ? '&' : '?'}${params}`;
}

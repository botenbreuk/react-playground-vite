import type { AxiosError } from 'axios';
import type { ErrorResponse } from './types';

export function getAxiosError(error: any) {
  const response = (error as AxiosError<ErrorResponse>).response;
  return { ...response?.data, status: response?.status };
}

export type Payload<T> = Record<string, unknown> | FormData | T;

export type ErrorResponse = {
  errorCode?: string;
};

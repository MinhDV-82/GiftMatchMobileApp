export interface ApiErr {
  status: number;
  errorCode: string;
  message: string;
  details?: Record<string, unknown>;
  errors?: Record<string, string>;
}

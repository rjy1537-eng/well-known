// API 응답 형식: 성공 { data }, 실패 { error, issues? }
export interface ApiSuccess<T> {
  data: T;
}

export interface ApiFailure {
  error: string;
  issues?: unknown[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AuthUser {
  id: number;
  email: string;
  name?: string;
  phoneNumber?: string;
  profileImage?: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
  phoneNumber?: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  isPublic?: boolean;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  isPublic?: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PostQuery extends PaginationQuery {
  authorId?: number;
  isPublic?: boolean;
  search?: string;
}
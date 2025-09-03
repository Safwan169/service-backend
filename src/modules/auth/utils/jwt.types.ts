export interface JwtPayload {
  sub: string; // userId
  email: string;
  role: string;
  isVerified: boolean;
  iat?: number;
  exp?: number;
}

export interface JwtRefreshPayload {
  sub: string; // userId
  jti: string; // unique token ID
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

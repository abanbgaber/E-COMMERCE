export type JwtPayload = {
  sub: string;
  email: string;
  role: string;
};

export type GoogleUser = {
  provider: 'GOOGLE';
  providerId: string;

  email: string;

  firstName: string;

  lastName: string;

  picture?: string;

  accessToken: string;
};

export type FacebookUser = {
  provider: 'FACEBOOK';
  providerId: string;

  email?: string;

  firstName: string;

  lastName: string;

  picture?: string;

  accessToken: string;
};

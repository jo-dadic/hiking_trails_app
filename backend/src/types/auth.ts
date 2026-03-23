export type AuthUser = {
  id: number;
  username: string;
  email: string;
};

export type RegisterUserInput = {
  username: string;
  email: string;
  password: string;
};

export type RegisterUserResult =
  | {
      status: "created";
      user: AuthUser & {
        createdAt: string;
      };
    }
  | {
      status: "username_taken" | "email_taken";
    };

export type LoginUserInput = {
  identifier: string;
  password: string;
};

export type LoginUserResult =
  | {
      status: "authenticated";
      session: {
        token: string;
        user: AuthUser;
      };
    }
  | {
      status: "user_not_found" | "invalid_credentials";
    };

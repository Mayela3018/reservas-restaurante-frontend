import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    rol: string;
    apiToken: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      rol: string;
      apiToken: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    rol: string;
    apiToken: string;
  }
}
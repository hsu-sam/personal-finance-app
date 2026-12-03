export interface User {
  _id: string;
  name: string;
  email: string;
  balance: number;
  isVerified: boolean;
}

export interface MeResponse {
  status: "success" | "fail";
  data: {
    user: User;
  };
}

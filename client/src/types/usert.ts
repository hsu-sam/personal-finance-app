export interface User {
  _id: string;
  name: string;
  email: string;
  balance: number;
  isVerified: boolean;
  timezone: string;
  notifications: {
    email: boolean;
    whatsapp: { enabled: boolean; phone?: string };
  };
}

export interface MeResponse {
  status: "success" | "fail";
  data: {
    user: User;
  };
}

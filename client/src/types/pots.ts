export interface Pots {
  _id: string;
  user: string;
  name: string;
  target: number;
  total: number;
  theme: string;
}

export interface PotsResponse {
  status: "success" | "fail";
  results: number;
  data: {
    pots: Pots;
  };
}

export interface PotPayload {
  name: string;
  target: number;
  theme: string;
}

export interface PotDepositPayload {
  amount: number;
}

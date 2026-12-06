export interface Pots {
  _id: string;
  user: string;
  name: string;
  target: number;
  total: number;
  progression: number;
  theme: string;
}

export interface PotsResponse {
  status: "success" | "fail";
  results: number;
  total_saved: number;
  data: {
    pots: Pots[];
    total_saved: number;
  };
}

export interface PotResponse {
  status: "success" | "fail";
  data: {
    pot: Pots;
  };
}

export interface PotPayload {
  name: string;
  target: number;
  theme: string;
}

export interface TransferPotPayload {
  amount: number | null;
}

export interface SummaryResponse {
  status: "success" | "fail";
  data: {
    summary: {
      income: number;
      expenses: number;
    };
  };
}

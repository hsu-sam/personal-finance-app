import { useQuery } from "@tanstack/react-query";
import { getSummary } from "../services/dashboard";

export const useSummary = () =>
  useQuery({ queryKey: ["summary"], queryFn: getSummary });

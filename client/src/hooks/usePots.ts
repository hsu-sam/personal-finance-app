import { useQuery } from "@tanstack/react-query";
import { getPots } from "../services/pots";

export const usePots = () => useQuery({ queryKey: ["pots"], queryFn: getPots });

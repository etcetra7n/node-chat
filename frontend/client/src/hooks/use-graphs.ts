import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function usePeopleGraph() {
  return useQuery({
    queryKey: [api.graphs.people.path],
    queryFn: async () => {
      const res = await fetch(api.graphs.people.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch people graph");
      return api.graphs.people.responses[200].parse(await res.json());
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // Cache for 5 mins
  });
}

export function useInterestGraph() {
  return useQuery({
    queryKey: [api.graphs.interests.path],
    queryFn: async () => {
      const res = await fetch(api.graphs.interests.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interest graph");
      return api.graphs.interests.responses[200].parse(await res.json());
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // Cache for 5 mins
  });
}

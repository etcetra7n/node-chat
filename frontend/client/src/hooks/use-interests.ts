import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertInterest } from "@shared/routes";
import { z } from "zod";

// --- Interest Management ---

export function useInterests(search?: string) {
  return useQuery({
    queryKey: [api.interests.list.path, search],
    queryFn: async () => {
      const url = search 
        ? `${api.interests.list.path}?search=${encodeURIComponent(search)}` 
        : api.interests.list.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interests");
      return api.interests.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertInterest) => {
      const validated = api.interests.create.input.parse(data);
      const res = await fetch(api.interests.create.path, {
        method: api.interests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.interests.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create interest");
      }
      return api.interests.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interests.list.path] });
    },
  });
}

// --- User Interests ---

export function useUserInterests() {
  return useQuery({
    queryKey: [api.userInterests.list.path],
    queryFn: async () => {
      const res = await fetch(api.userInterests.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user interests");
      return api.userInterests.list.responses[200].parse(await res.json());
    },
  });
}

export function useAddUserInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (interestId: number) => {
      const res = await fetch(api.userInterests.add.path, {
        method: api.userInterests.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interestId }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to add interest to profile");
      return api.userInterests.add.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userInterests.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.graphs.people.path] }); // Update graphs too
      queryClient.invalidateQueries({ queryKey: [api.graphs.interests.path] });
    },
  });
}

export function useRemoveUserInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (interestId: number) => {
      const url = buildUrl(api.userInterests.remove.path, { id: interestId });
      const res = await fetch(url, {
        method: api.userInterests.remove.method,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to remove interest");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userInterests.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.graphs.people.path] });
      queryClient.invalidateQueries({ queryKey: [api.graphs.interests.path] });
    },
  });
}

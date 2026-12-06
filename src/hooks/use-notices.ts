"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/axios";
import type { CreateNoticeInput, NoticeDto, UpdateNoticeInput } from "@/lib/schemas/notice";
import type { ApiSuccess, Paged } from "@/types/api";

const NOTICES_KEY = ["notices"] as const;

export function useNotices(page: number, pageSize = 20) {
  return useQuery({
    queryKey: [...NOTICES_KEY, { page, pageSize }],
    queryFn: async () => {
      const { data } = await api.get<ApiSuccess<Paged<NoticeDto>>>("/notices", { params: { page, pageSize } });
      return data.data;
    },
  });
}

export function useCreateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateNoticeInput) => {
      const { data } = await api.post<ApiSuccess<NoticeDto>>("/notices", input);
      return data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
  });
}

export function useUpdateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: UpdateNoticeInput }) => {
      const { data } = await api.patch<ApiSuccess<NoticeDto>>(`/notices/${id}`, input);
      return data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
  });
}

export function useDeleteNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/notices/${id}`);
      return id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
  });
}

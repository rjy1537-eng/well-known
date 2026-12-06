"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/common/button";
import { EmptyState } from "@/components/common/empty-state";
import { TextAreaField, TextField } from "@/components/common/text-field";
import { useCreateNotice, useDeleteNotice, useNotices, useUpdateNotice } from "@/hooks/use-notices";
import { extractApiError } from "@/lib/axios";
import { useDialogStore } from "@/lib/dialog-store";
import type { NoticeDto } from "@/lib/schemas/notice";

interface NoticeManagerProps {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const PAGE_SIZE = 20;
const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });

export function NoticeManager({ canCreate, canUpdate, canDelete }: NoticeManagerProps) {
  const [page, setPage] = useState(1);
  const notices = useNotices(page, PAGE_SIZE);
  const showAlert = useDialogStore((state) => state.showAlert);
  const totalPages = notices.data ? Math.max(1, Math.ceil(notices.data.total / PAGE_SIZE)) : 1;

  return (
    <div className="flex flex-col gap-8">
      {canCreate ? <NoticeCreateForm onError={(message) => showAlert(message, { tone: "error" })} /> : null}

      <section aria-label="공지 목록">
        {notices.isPending ? <p className="text-sm text-muted">불러오는 중…</p> : null}
        {notices.isError ? (
          <p role="alert" className="text-sm text-danger">
            {extractApiError(notices.error, "목록을 불러오지 못했습니다.")}
          </p>
        ) : null}
        {notices.data && notices.data.items.length === 0 ? <EmptyState message="등록된 공지가 없습니다." /> : null}
        {notices.data && notices.data.items.length > 0 ? (
          <ul className="divide-y divide-line rounded border border-line bg-surface">
            {notices.data.items.map((notice) => (
              <NoticeRow
                key={notice.id}
                notice={notice}
                canUpdate={canUpdate}
                canDelete={canDelete}
                onError={(message) => showAlert(message, { tone: "error" })}
              />
            ))}
          </ul>
        ) : null}
        {totalPages > 1 ? (
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              이전
            </Button>
            <span className="text-muted">
              {page} / {totalPages}
            </span>
            <Button variant="secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              다음
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function NoticeCreateForm({ onError }: { onError: (message: string) => void }) {
  const createNotice = useCreateNotice();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createNotice.mutate(
      { title, content, isPinned, isPublished: true },
      {
        onSuccess: () => {
          setTitle("");
          setContent("");
          setIsPinned(false);
        },
        onError: (error) => onError(extractApiError(error, "공지를 등록하지 못했습니다.")),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded border border-line bg-surface p-4">
      <h2 className="text-sm font-semibold text-foreground">새 공지</h2>
      <TextField id="notice-title" label="제목" value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} />
      <TextAreaField id="notice-content" label="내용" value={content} onChange={(event) => setContent(event.target.value)} />
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input type="checkbox" checked={isPinned} onChange={(event) => setIsPinned(event.target.checked)} />
        상단 고정
      </label>
      <div className="flex justify-end">
        <Button type="submit" disabled={createNotice.isPending || !title.trim() || !content.trim()}>
          {createNotice.isPending ? "등록 중…" : "등록"}
        </Button>
      </div>
    </form>
  );
}

interface NoticeRowProps {
  notice: NoticeDto;
  canUpdate: boolean;
  canDelete: boolean;
  onError: (message: string) => void;
}

function NoticeRow({ notice, canUpdate, canDelete, onError }: NoticeRowProps) {
  const updateNotice = useUpdateNotice();
  const deleteNotice = useDeleteNotice();
  const busy = updateNotice.isPending || deleteNotice.isPending;

  function togglePublished() {
    updateNotice.mutate(
      { id: notice.id, input: { isPublished: !notice.isPublished } },
      { onError: (error) => onError(extractApiError(error, "공지를 수정하지 못했습니다.")) },
    );
  }

  function handleDelete() {
    if (!window.confirm(`「${notice.title}」 공지를 삭제할까요?`)) return;
    deleteNotice.mutate(notice.id, {
      onError: (error) => onError(extractApiError(error, "공지를 삭제하지 못했습니다.")),
    });
  }

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
          {notice.isPinned ? <span className="rounded bg-brand-soft px-1.5 text-xs text-brand-strong">고정</span> : null}
          {notice.isPublished ? null : <span className="rounded bg-danger-soft px-1.5 text-xs text-danger">비공개</span>}
          <span className="truncate">{notice.title}</span>
        </p>
        <p className="wk-prose mt-1 line-clamp-2 text-sm text-muted">{notice.content}</p>
        <p className="mt-1 text-xs text-muted">{dateFormat.format(new Date(notice.createdAt))}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        {canUpdate ? (
          <Button variant="secondary" disabled={busy} onClick={togglePublished}>
            {notice.isPublished ? "비공개로" : "공개로"}
          </Button>
        ) : null}
        {canDelete ? (
          <Button variant="danger" disabled={busy} onClick={handleDelete}>
            삭제
          </Button>
        ) : null}
      </div>
    </li>
  );
}

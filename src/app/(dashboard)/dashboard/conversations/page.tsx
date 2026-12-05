"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, MessageSquare } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { listConversations } from "@/services/conversations";
import { SENTIMENTS } from "@/constants";
import type { Conversation } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { TranscriptPanel } from "@/components/voice/TranscriptPanel";
import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@/components/ui/Table";
import { formatDateTime, formatDuration, timeAgo } from "@/lib/utils";
import { toast } from "@/components/ui/Toast";

export default function ConversationsPage() {
  const business = useBusinessStore((s) => s.business);
  const businessId = business?.id;
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Conversation | null>(null);

  useEffect(() => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    listConversations(businessId)
      .then((data) => {
        if (!cancelled) setConversations(data);
      })
      .catch((err: unknown) =>
        toast.error(
          "Could not load conversations",
          err instanceof Error ? err.message : undefined
        )
      )
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((c) =>
      [c.caller_name, c.caller_phone, c.summary, c.outcome]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [conversations, search]);

  const totalSeconds = conversations.reduce(
    (sum, c) => sum + c.duration_seconds,
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Conversations</h1>
          <p className="mt-1 text-xs text-slate-500">
            Transcripts and summaries from every AI-handled call.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span>
            <strong className="text-slate-200">{conversations.length}</strong>{" "}
            calls
          </span>
          <span>
            <strong className="text-slate-200">
              {formatDuration(totalSeconds)}
            </strong>{" "}
            total
          </span>
        </div>
      </div>

      <div className="max-w-xs">
        <Input
          placeholder="Search callers, summaries…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<MessageSquare className="h-5 w-5" />}
              title={search ? "No matching conversations" : "No conversations yet"}
              description={
                search
                  ? "Try a different search term."
                  : "When your agent handles calls, transcripts will appear here."
              }
            />
          </div>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Caller</Th>
                <Th>Channel</Th>
                <Th>Duration</Th>
                <Th>Sentiment</Th>
                <Th>When</Th>
                <Th className="text-right">Transcript</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((conversation) => {
                const sentiment = SENTIMENTS.find(
                  (s) => s.value === conversation.sentiment
                );
                return (
                  <Tr key={conversation.id}>
                    <Td>
                      <p className="font-medium text-slate-200">
                        {conversation.caller_name ||
                          conversation.caller_phone ||
                          "Web visitor"}
                      </p>
                      <p className="max-w-[240px] truncate text-[11px] text-slate-500">
                        {conversation.summary || "—"}
                      </p>
                    </Td>
                    <Td>
                      <Badge color="slate">{conversation.channel}</Badge>
                    </Td>
                    <Td>{formatDuration(conversation.duration_seconds)}</Td>
                    <Td>
                      {sentiment && (
                        <span className={`badge ${sentiment.className}`}>
                          {sentiment.label}
                        </span>
                      )}
                    </Td>
                    <Td>
                      <span title={formatDateTime(conversation.created_at)}>
                        {timeAgo(conversation.created_at)}
                      </span>
                    </Td>
                    <Td className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelected(conversation)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        )}
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.caller_name || selected?.caller_phone || "Conversation"}
        description={
          selected
            ? `${formatDateTime(selected.created_at)} · ${formatDuration(
                selected.duration_seconds
              )}`
            : undefined
        }
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {SENTIMENTS.find((s) => s.value === selected.sentiment) && (
                <span
                  className={`badge ${
                    SENTIMENTS.find((s) => s.value === selected.sentiment)!
                      .className
                  }`}
                >
                  {
                    SENTIMENTS.find((s) => s.value === selected.sentiment)!
                      .label
                  }
                </span>
              )}
              {selected.outcome && (
                <Badge color="sky">{selected.outcome}</Badge>
              )}
            </div>
            {selected.summary && (
              <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Summary
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {selected.summary}
                </p>
              </div>
            )}
            <div className="flex h-[360px] flex-col rounded-lg border border-white/5 bg-white/[0.01] p-2">
              <TranscriptPanel
                transcript={selected.transcript}
                emptyLabel="No transcript was captured for this call."
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

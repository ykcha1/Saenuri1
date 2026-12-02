import type { SupabaseClient } from "@supabase/supabase-js";

export const PRAYER_SELECT =
  "id, content, visibility, answered, answer_note, answered_at, created_at, updated_at, household_id, author_id, author:profiles!prayer_requests_author_id_fkey(name), household:households(name), prayer_reactions(count), prayer_comments(count)";

export type PrayerRow = {
  id: string;
  content: string;
  visibility: "all" | "leader";
  answered: boolean;
  answer_note: string | null;
  answered_at: string | null;
  created_at: string;
  updated_at: string;
  household_id: string;
  author_id: string;
  author: { name: string } | null;
  household: { name: string } | null;
  prayer_reactions: { count: number }[];
  prayer_comments: { count: number }[];
  reacted?: boolean;
};

/** 내가 "기도했어요"를 누른 기도제목 표시 */
export async function withMyReactions(
  supabase: SupabaseClient,
  userId: string,
  rows: PrayerRow[],
) {
  if (!rows.length) return rows;
  const { data } = await supabase
    .from("prayer_reactions")
    .select("prayer_id")
    .eq("user_id", userId)
    .in("prayer_id", rows.map((r) => r.id));
  const mine = new Set((data ?? []).map((r) => r.prayer_id as string));
  return rows.map((r) => ({ ...r, reacted: mine.has(r.id) }));
}

/** Supabase 응답에서 오류가 있으면 화면에 알리고, 없으면 데이터를 돌려줍니다. */
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(`데이터를 불러오지 못했어요 (${res.error.message})`);
  return res.data as T;
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";

export type FormState = { error?: string };

function readPrayerForm(formData: FormData) {
  const content = String(formData.get("content") ?? "").trim();
  const visibility = formData.get("visibility") === "leader" ? "leader" : "all";
  return { content, visibility };
}

export async function createPrayer(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase, profile } = await requireMember();
  if (!profile.household_id) return { error: "가정이 지정되지 않았어요. 목자님께 가정 지정을 부탁해 주세요." };
  const { content, visibility } = readPrayerForm(formData);
  if (!content) return { error: "기도제목을 입력해 주세요." };

  const { error } = await supabase.from("prayer_requests").insert({
    household_id: profile.household_id,
    author_id: profile.id,
    content,
    visibility,
  });
  if (error) return { error: `저장하지 못했어요: ${error.message}` };
  revalidatePath("/", "layout");
  redirect("/prayers");
}

export async function updatePrayer(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireMember();
  const { content, visibility } = readPrayerForm(formData);
  if (!content) return { error: "기도제목을 입력해 주세요." };
  const { error, count } = await supabase
    .from("prayer_requests")
    .update({ content, visibility, updated_at: new Date().toISOString() }, { count: "exact" })
    .eq("id", id);
  if (error) return { error: `저장하지 못했어요: ${error.message}` };
  if (!count) return { error: "수정 권한이 없어요." };
  revalidatePath("/", "layout");
  redirect(`/prayers/${id}`);
}

export async function deletePrayer(id: string) {
  const { supabase } = await requireMember();
  const { error } = await supabase.from("prayer_requests").delete().eq("id", id);
  if (error) throw new Error("삭제하지 못했어요.");
  revalidatePath("/", "layout");
  redirect("/prayers");
}

export async function toggleReaction(id: string, reacted: boolean) {
  const { supabase, profile } = await requireMember();
  if (reacted) {
    await supabase.from("prayer_reactions").delete().eq("prayer_id", id).eq("user_id", profile.id);
  } else {
    await supabase.from("prayer_reactions").upsert(
      { prayer_id: id, user_id: profile.id },
      { onConflict: "prayer_id,user_id", ignoreDuplicates: true },
    );
  }
  revalidatePath("/", "layout");
}

export async function setAnswered(id: string, formData: FormData) {
  const { supabase } = await requireMember();
  const answered = formData.get("answered") === "true";
  const note = String(formData.get("answer_note") ?? "").trim();
  const { error } = await supabase
    .from("prayer_requests")
    .update({
      answered,
      answer_note: answered ? note || null : null,
      answered_at: answered ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw new Error("저장하지 못했어요.");
  revalidatePath("/", "layout");
}

export async function addComment(prayerId: string, formData: FormData) {
  const { supabase, profile } = await requireMember();
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;
  const { error } = await supabase
    .from("prayer_comments")
    .insert({ prayer_id: prayerId, author_id: profile.id, content });
  if (error) throw new Error("댓글을 저장하지 못했어요.");
  revalidatePath(`/prayers/${prayerId}`);
}

export async function deleteComment(commentId: string, prayerId: string) {
  const { supabase } = await requireMember();
  await supabase.from("prayer_comments").delete().eq("id", commentId);
  revalidatePath(`/prayers/${prayerId}`);
}

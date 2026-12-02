"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { kstLocalToIso, ymd } from "@/lib/date";
import type { AttendanceStatus, EventCategory } from "@/lib/types";

export type FormState = { error?: string };
const CATEGORIES: EventCategory[] = ["meeting", "church", "birthday", "etc"];

function readEventForm(formData: FormData) {
  const s = (k: string) => String(formData.get(k) ?? "").trim();
  const title = s("title");
  const categoryRaw = s("category") as EventCategory;
  const category = CATEGORIES.includes(categoryRaw) ? categoryRaw : "etc";
  const allDay = formData.get("all_day") === "on";
  const start = s("start");
  const end = s("end");
  if (!title) return { error: "제목을 입력해 주세요." } as const;
  if (!start) return { error: "시작 날짜를 입력해 주세요." } as const;

  // 하루 종일: 날짜만 → 한국 시간 00:00 으로 저장
  const toIso = (v: string) => kstLocalToIso(allDay ? `${v.slice(0, 10)}T00:00` : v);
  const starts_at = toIso(start);
  const ends_at = end ? toIso(end) : null;
  if (ends_at && ends_at < starts_at) return { error: "끝나는 시간이 시작보다 빨라요." } as const;

  return {
    values: {
      title,
      category,
      all_day: allDay,
      starts_at,
      ends_at,
      location: s("location") || null,
      duty: s("duty") || null,
      description: s("description") || null,
    },
  } as const;
}

export async function createEvent(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase, isLeader, profile } = await requireMember();
  if (!isLeader) return { error: "일정은 목자님만 등록할 수 있어요." };
  const parsed = readEventForm(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { data, error } = await supabase
    .from("events")
    .insert({ ...parsed.values, created_by: profile.id })
    .select("id, starts_at")
    .single();
  if (error) return { error: `저장하지 못했어요: ${error.message}` };
  revalidatePath("/", "layout");
  redirect(`/calendar?d=${ymd(data.starts_at)}`);
}

export async function updateEvent(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const { supabase, isLeader } = await requireMember();
  if (!isLeader) return { error: "일정은 목자님만 수정할 수 있어요." };
  const parsed = readEventForm(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { error } = await supabase.from("events").update(parsed.values).eq("id", id);
  if (error) return { error: `저장하지 못했어요: ${error.message}` };
  revalidatePath("/", "layout");
  redirect(`/calendar/${id}`);
}

export async function deleteEvent(id: string) {
  const { supabase, isLeader } = await requireMember();
  if (!isLeader) throw new Error("일정은 목자님만 삭제할 수 있어요.");
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw new Error("삭제하지 못했어요.");
  revalidatePath("/", "layout");
  redirect("/calendar");
}

export async function setAttendance(eventId: string, status: AttendanceStatus) {
  const { supabase, profile } = await requireMember();
  const { error } = await supabase.from("event_attendance").upsert(
    { event_id: eventId, user_id: profile.id, status, updated_at: new Date().toISOString() },
    { onConflict: "event_id,user_id" },
  );
  if (error) throw new Error("저장하지 못했어요.");
  revalidatePath("/", "layout");
}

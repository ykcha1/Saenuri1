"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";

function done() {
  revalidatePath("/", "layout");
}

export async function updateMyProfile(formData: FormData) {
  const { supabase, profile } = await requireMember();
  const name = String(formData.get("name") ?? "").trim();
  const birthday = String(formData.get("birthday") ?? "").trim();
  const household = String(formData.get("household_id") ?? "");
  if (!name) throw new Error("이름을 입력해 주세요.");
  const { error } = await supabase
    .from("profiles")
    .update({ name, birthday: birthday || null, household_id: household || null })
    .eq("id", profile.id);
  if (error) throw new Error("저장하지 못했어요.");
  done();
}

export async function signOut() {
  const { supabase } = await requireMember();
  await supabase.auth.signOut();
  redirect("/login");
}

// ---------- 목자 전용 ----------

export async function regenerateCode() {
  const { supabase } = await requireMember();
  const { error } = await supabase.rpc("regenerate_invite_code");
  if (error) throw new Error(error.message);
  done();
}

export async function updateGroupName(formData: FormData) {
  const { supabase } = await requireMember();
  const name = String(formData.get("group_name") ?? "").trim();
  if (!name) return;
  const { error } = await supabase.from("settings").update({ group_name: name }).eq("id", 1);
  if (error) throw new Error("저장하지 못했어요.");
  done();
}

export async function addHousehold(formData: FormData) {
  const { supabase } = await requireMember();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const { error } = await supabase.from("households").insert({ name });
  if (error) throw new Error("가정을 추가하지 못했어요.");
  done();
}

export async function renameHousehold(id: string, formData: FormData) {
  const { supabase } = await requireMember();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const { error } = await supabase.from("households").update({ name }).eq("id", id);
  if (error) throw new Error("저장하지 못했어요.");
  done();
}

export async function deleteHousehold(id: string) {
  const { supabase } = await requireMember();
  const { error } = await supabase.from("households").delete().eq("id", id);
  if (error) throw new Error("삭제하지 못했어요.");
  done();
}

export async function updateMember(userId: string, formData: FormData) {
  const { supabase } = await requireMember();
  const role = String(formData.get("role"));
  const household = String(formData.get("household_id") ?? "");
  const r1 = await supabase.rpc("set_member_role", { p_user: userId, p_role: role });
  if (r1.error) throw new Error(r1.error.message);
  const r2 = await supabase.rpc("set_member_household", { p_user: userId, p_household: household || null });
  if (r2.error) throw new Error(r2.error.message);
  done();
}

export async function removeMember(userId: string) {
  const { supabase } = await requireMember();
  const { error } = await supabase.rpc("remove_member", { p_user: userId });
  if (error) throw new Error(error.message);
  done();
}

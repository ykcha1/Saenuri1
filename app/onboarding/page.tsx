import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingForm from "./OnboardingForm";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (profile) redirect("/");

  return (
    <main className="mx-auto min-h-dvh max-w-md px-6 py-10">
      <h1 className="text-2xl font-bold">목장 가입하기</h1>
      <p className="mt-1 mb-6 text-stone-500">목자님께 받은 초대 코드를 입력해 주세요.</p>
      <OnboardingForm />
    </main>
  );
}

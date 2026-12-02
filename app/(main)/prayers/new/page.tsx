import PageHeader from "@/components/PageHeader";
import { requireMember } from "@/lib/auth";
import { createPrayer } from "../actions";
import PrayerForm from "../PrayerForm";

export default async function NewPrayerPage() {
  const { supabase, profile } = await requireMember();
  const { data: household } = profile.household_id
    ? await supabase.from("households").select("name").eq("id", profile.household_id).maybeSingle()
    : { data: null };

  return (
    <>
      <PageHeader title="기도제목 나누기" back="/prayers" />
      <PrayerForm action={createPrayer} householdName={household?.name ?? "(가정 미지정)"} />
    </>
  );
}

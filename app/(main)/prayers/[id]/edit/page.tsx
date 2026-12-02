import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { requireMember } from "@/lib/auth";
import { updatePrayer } from "../../actions";
import PrayerForm from "../../PrayerForm";

export default async function EditPrayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await requireMember();
  const { data: prayer } = await supabase
    .from("prayer_requests")
    .select("id, content, visibility, author_id, household_id, household:households(name)")
    .eq("id", id)
    .maybeSingle();
  if (!prayer) notFound();
  if (prayer.author_id !== profile.id && prayer.household_id !== profile.household_id) notFound();

  const household = prayer.household as unknown as { name: string } | null;
  return (
    <>
      <PageHeader title="기도제목 수정" back={`/prayers/${id}`} />
      <PrayerForm
        action={updatePrayer.bind(null, id)}
        initial={{ content: prayer.content, visibility: prayer.visibility }}
        householdName={household?.name ?? ""}
      />
    </>
  );
}

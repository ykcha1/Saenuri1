import { notFound, redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { requireMember } from "@/lib/auth";
import { isoToKstLocal } from "@/lib/date";
import type { ChurchEvent } from "@/lib/types";
import { updateEvent } from "../../actions";
import EventForm from "../../EventForm";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, isLeader } = await requireMember();
  if (!isLeader) redirect(`/calendar/${id}`);
  const { data: e } = await supabase.from("events").select("*").eq("id", id).maybeSingle<ChurchEvent>();
  if (!e) notFound();

  const local = (iso: string | null) => (iso ? (e.all_day ? isoToKstLocal(iso).slice(0, 10) : isoToKstLocal(iso)) : "");
  return (
    <>
      <PageHeader title="일정 수정" back={`/calendar/${id}`} />
      <EventForm
        action={updateEvent.bind(null, id)}
        submitLabel="저장"
        initial={{
          title: e.title, category: e.category, all_day: e.all_day,
          start: local(e.starts_at), end: local(e.ends_at),
          location: e.location ?? "", duty: e.duty ?? "", description: e.description ?? "",
        }}
      />
    </>
  );
}

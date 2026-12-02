import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { requireMember } from "@/lib/auth";
import { todayYmd } from "@/lib/date";
import { createEvent } from "../actions";
import EventForm from "../EventForm";

export default async function NewEventPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { isLeader } = await requireMember();
  if (!isLeader) redirect("/calendar");
  const { d } = await searchParams;
  const date = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : todayYmd();

  return (
    <>
      <PageHeader title="일정 등록" back="/calendar" />
      <EventForm
        action={createEvent}
        initial={{ title: "", category: "meeting", all_day: false, start: `${date}T19:30`, end: "",
          location: "", duty: "", description: "" }}
      />
    </>
  );
}

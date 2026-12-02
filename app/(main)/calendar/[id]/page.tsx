import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { ClockIcon, PinIcon, UsersIcon } from "@/components/icons";
import { requireMember } from "@/lib/auth";
import { formatEventWhen, ymd } from "@/lib/date";
import { ATTENDANCE_LABEL, CATEGORY_COLOR, CATEGORY_LABEL, type AttendanceStatus, type ChurchEvent } from "@/lib/types";
import { deleteEvent } from "../actions";
import AttendanceButtons from "./AttendanceButtons";
import { must } from "../../prayers/queries";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile, isLeader } = await requireMember();

  const [{ data: e }, attendanceRes, { count: memberCount }] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).maybeSingle<ChurchEvent>(),
    supabase.from("event_attendance").select("status, user_id, user:profiles(name)").eq("event_id", id),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  if (!e) notFound();
  const attendance = must(attendanceRes);

  const rows = attendance.map((a) => ({
    status: a.status as AttendanceStatus,
    userId: a.user_id as string,
    name: (a.user as unknown as { name: string } | null)?.name ?? "",
  }));
  const mine = rows.find((r) => r.userId === profile.id)?.status ?? null;
  const groups = (["yes", "maybe", "no"] as AttendanceStatus[]).map((s) => ({
    status: s,
    names: rows.filter((r) => r.status === s).map((r) => r.name),
  }));
  const noAnswer = (memberCount ?? 0) - rows.length;

  return (
    <>
      <PageHeader
        title="일정"
        back={`/calendar?d=${ymd(e.starts_at)}`}
        action={isLeader && (
          <Link href={`/calendar/${id}/edit`} className="text-[15px] font-semibold text-emerald-700">수정</Link>
        )}
      />

      <article className="card space-y-3">
        <div className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded-full ${CATEGORY_COLOR[e.category]}`} />
          <span className="text-[14px] text-stone-500">{CATEGORY_LABEL[e.category]}</span>
        </div>
        <h2 className="text-2xl font-bold">{e.title}</h2>
        <p className="flex items-start gap-2 text-stone-700"><ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />{formatEventWhen(e)}</p>
        {e.location && (
          <p className="flex items-start gap-2 text-stone-700">
            <PinIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <a href={`https://map.naver.com/p/search/${encodeURIComponent(e.location)}`} target="_blank" rel="noreferrer" className="underline decoration-stone-300">
              {e.location}
            </a>
          </p>
        )}
        {e.duty && (
          <p className="flex items-start gap-2 whitespace-pre-wrap text-stone-700"><UsersIcon className="mt-0.5 h-5 w-5 shrink-0" />{e.duty}</p>
        )}
        {e.description && <p className="whitespace-pre-wrap border-t border-stone-100 pt-3 leading-relaxed">{e.description}</p>}
      </article>

      <section className="mt-6">
        <h2 className="mb-2 font-bold">참석하시나요?</h2>
        <AttendanceButtons eventId={id} mine={mine} />
        <div className="mt-4 space-y-2 text-[15px]">
          {groups.map((g) => (
            <p key={g.status}>
              <span className="mr-2 font-semibold">{ATTENDANCE_LABEL[g.status]} {g.names.length}</span>
              <span className="text-stone-600">{g.names.join(", ")}</span>
            </p>
          ))}
          {noAnswer > 0 && <p className="text-stone-400">아직 응답 안 함 {noAnswer}명</p>}
        </div>
      </section>

      {isLeader && (
        <form action={deleteEvent.bind(null, id)} className="mt-10">
          <SubmitButton className="btn-danger w-full" pendingText="삭제 중…" confirm="이 일정을 삭제할까요?">일정 삭제</SubmitButton>
        </form>
      )}
    </>
  );
}

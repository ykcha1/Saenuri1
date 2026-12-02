import Link from "next/link";
import EventItem from "@/components/EventItem";
import PageHeader from "@/components/PageHeader";
import { ChevronLeft, ChevronRight, PlusIcon } from "@/components/icons";
import { requireMember } from "@/lib/auth";
import { WEEKDAY_LABELS, formatDate, monthGrid, monthRangeIso, shiftMonth, todayYmd, ymd } from "@/lib/date";
import { CATEGORY_COLOR, type ChurchEvent } from "@/lib/types";
import { must } from "../prayers/queries";

type Birthday = { name: string; date: string };

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; d?: string }>;
}) {
  const { m, d } = await searchParams;
  const { supabase, isLeader } = await requireMember();

  const today = todayYmd();
  const selected = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  const monthKey = (m && /^\d{4}-\d{2}$/.test(m) ? m : null) ?? selected?.slice(0, 7) ?? today.slice(0, 7);
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, 7));
  const { start, end } = monthRangeIso(year, month);

  const [eventsRes, membersRes] = await Promise.all([
    supabase.from("events").select("*")
      .lt("starts_at", end)
      .or(`starts_at.gte.${start},ends_at.gte.${start}`)
      .order("starts_at"),
    supabase.from("profiles").select("name, birthday").not("birthday", "is", null),
  ]);
  const events = must(eventsRes) as ChurchEvent[];
  const members = must(membersRes);

  // 날짜별 일정 묶기 (여러 날 일정은 기간 내 모든 날에 표시)
  const cells = monthGrid(year, month);
  const byDay = new Map<string, ChurchEvent[]>();
  for (const day of cells) {
    if (!day) continue;
    const list = events.filter((e) => ymd(e.starts_at) <= day && day <= ymd(e.ends_at ?? e.starts_at));
    if (list.length) byDay.set(day, list);
  }
  // 멤버 생일 (프로필에 입력한 경우)
  const birthdays = new Map<string, Birthday[]>();
  for (const p of members ?? []) {
    const day = `${monthKey}-${String(p.birthday).slice(8, 10)}`;
    if (String(p.birthday).slice(5, 7) !== monthKey.slice(5, 7)) continue;
    birthdays.set(day, [...(birthdays.get(day) ?? []), { name: p.name, date: day }]);
  }

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const mk = (y: number, mo: number) => `${y}-${String(mo).padStart(2, "0")}`;

  const listDays = selected
    ? [selected]
    : [...new Set([...byDay.keys(), ...birthdays.keys()])].sort();

  return (
    <>
      <PageHeader
        title="일정"
        action={isLeader && (
          <Link href={`/calendar/new${selected ? `?d=${selected}` : ""}`} className="btn-primary px-3 py-2 text-[15px]">
            <PlusIcon className="h-5 w-5" /> 일정
          </Link>
        )}
      />

      <div className="card px-2 pb-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <Link href={`/calendar?m=${mk(prev.year, prev.month)}`} aria-label="이전 달" className="rounded-full p-2 text-stone-500"><ChevronLeft /></Link>
          <h2 className="text-lg font-bold">{year}년 {month}월</h2>
          <Link href={`/calendar?m=${mk(next.year, next.month)}`} aria-label="다음 달" className="rounded-full p-2 text-stone-500"><ChevronRight /></Link>
        </div>
        <div className="grid grid-cols-7 text-center text-[13px] text-stone-400">
          {WEEKDAY_LABELS.map((w, i) => (
            <div key={w} className={i === 0 ? "text-rose-500" : i === 6 ? "text-sky-600" : ""}>{w}</div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-y-1">
          {cells.map((day, i) => {
            if (!day) return <div key={i} />;
            const dayEvents = byDay.get(day) ?? [];
            const isSel = day === selected;
            const isToday = day === today;
            return (
              <Link
                key={day}
                href={isSel ? `/calendar?m=${monthKey}` : `/calendar?d=${day}`}
                scroll={false}
                className={`flex h-14 flex-col items-center rounded-xl pt-1 ${isSel ? "bg-emerald-700 text-white" : ""}`}
              >
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[15px] ${
                  isToday && !isSel ? "bg-emerald-100 font-bold text-emerald-800" : ""
                } ${!isSel && i % 7 === 0 ? "text-rose-500" : ""} ${!isSel && i % 7 === 6 ? "text-sky-600" : ""}`}>
                  {Number(day.slice(8))}
                </span>
                <span className="mt-0.5 flex gap-0.5">
                  {dayEvents.slice(0, 3).map((e) => (
                    <span key={e.id} className={`h-1.5 w-1.5 rounded-full ${isSel ? "bg-white" : CATEGORY_COLOR[e.category]}`} />
                  ))}
                  {birthdays.has(day) && <span className="text-[10px] leading-none">🎂</span>}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="mt-5 space-y-4">
        {selected && (
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{formatDate(`${selected}T12:00:00+09:00`)}</h2>
            <Link href={`/calendar?m=${monthKey}`} className="text-[15px] text-emerald-700">이번 달 전체 보기</Link>
          </div>
        )}
        {listDays.every((day) => !byDay.has(day) && !birthdays.has(day)) && (
          <p className="py-8 text-center text-stone-400">{selected ? "이 날은 일정이 없어요." : "이번 달 일정이 아직 없어요."}</p>
        )}
        {listDays.map((day) => {
          const list = byDay.get(day) ?? [];
          const bdays = birthdays.get(day) ?? [];
          if (!list.length && !bdays.length) return null;
          return (
            <div key={day} className="space-y-2">
              {!selected && <h3 className="text-[15px] font-semibold text-stone-500">{formatDate(`${day}T12:00:00+09:00`)}</h3>}
              {bdays.map((b) => (
                <div key={b.name} className="card flex items-center gap-2 border-rose-100 bg-rose-50">🎂 <b>{b.name}</b>님 생일</div>
              ))}
              {list.map((e) => <EventItem key={e.id} event={e} />)}
            </div>
          );
        })}
      </section>
    </>
  );
}

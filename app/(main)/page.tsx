import Link from "next/link";
import EventItem from "@/components/EventItem";
import { requireMember } from "@/lib/auth";
import { formatDate } from "@/lib/date";
import type { ChurchEvent } from "@/lib/types";
import PrayerCard from "./prayers/PrayerCard";
import { PRAYER_SELECT, must, withMyReactions, type PrayerRow } from "./prayers/queries";

export default async function HomePage() {
  const { supabase, profile } = await requireMember();
  const now = new Date().toISOString();

  const [{ data: settings }, eventsRes, prayersRes] = await Promise.all([
    supabase.from("settings").select("group_name").maybeSingle(),
    supabase.from("events").select("*")
      .or(`starts_at.gte.${now},ends_at.gte.${now}`)
      .order("starts_at").limit(3),
    supabase.from("prayer_requests").select(PRAYER_SELECT)
      .eq("answered", false).order("created_at", { ascending: false }).limit(5),
  ]);
  const events = must(eventsRes);
  const prayers = must(prayersRes);
  const recent = await withMyReactions(supabase, profile.id, prayers as unknown as PrayerRow[]);

  return (
    <div className="space-y-7 pt-6">
      <header>
        <p className="text-stone-500">{formatDate(new Date())}</p>
        <h1 className="text-2xl font-bold">{profile.name}님, 평안하세요 🌿</h1>
        <p className="text-stone-500">{settings?.group_name}</p>
      </header>

      <section>
        <SectionTitle title="다가오는 일정" href="/calendar" />
        {events.length ? (
          <div className="space-y-2">
            {(events as ChurchEvent[]).map((e) => <EventItem key={e.id} event={e} />)}
          </div>
        ) : (
          <p className="card text-center text-stone-400">예정된 일정이 없어요</p>
        )}
      </section>

      <section>
        <SectionTitle title="함께 기도해요" href="/prayers" />
        {recent.length ? (
          <div className="space-y-3">
            {recent.map((p) => <PrayerCard key={p.id} prayer={p} />)}
          </div>
        ) : (
          <Link href="/prayers/new" className="card block text-center text-stone-500">
            첫 기도제목을 나눠 주세요 🙏
          </Link>
        )}
      </section>

      <section className="rounded-2xl border border-dashed border-stone-300 p-4 text-[15px] text-stone-500">
        📖 주일 설교 · ✝️ 오늘의 말씀 · 💬 목장 채팅은 다음 업데이트에서 만나요!
      </section>
    </div>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-lg font-bold">{title}</h2>
      <Link href={href} className="text-[15px] text-emerald-700">전체 보기</Link>
    </div>
  );
}

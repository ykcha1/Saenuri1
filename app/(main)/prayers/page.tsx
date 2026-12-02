import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { PlusIcon } from "@/components/icons";
import { requireMember } from "@/lib/auth";
import { timeAgo } from "@/lib/date";
import type { Household } from "@/lib/types";
import PrayerCard from "./PrayerCard";
import { PRAYER_SELECT, must, withMyReactions, type PrayerRow } from "./queries";

type Tab = "recent" | "household" | "answered";
const TABS: { key: Tab; label: string }[] = [
  { key: "recent", label: "최근" },
  { key: "household", label: "가정별" },
  { key: "answered", label: "응답됨 ✨" },
];

export default async function PrayersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; h?: string }>;
}) {
  const { tab: tabParam, h } = await searchParams;
  const tab: Tab = TABS.some((t) => t.key === tabParam) ? (tabParam as Tab) : "recent";
  const { supabase, profile } = await requireMember();

  const newButton = (
    <Link href="/prayers/new" className="btn-primary px-3 py-2 text-[15px]">
      <PlusIcon className="h-5 w-5" /> 기도제목
    </Link>
  );

  // 특정 가정의 기도제목 모아보기
  if (h) {
    const [{ data: household }, res] = await Promise.all([
      supabase.from("households").select("id, name").eq("id", h).maybeSingle<Household>(),
      supabase.from("prayer_requests").select(PRAYER_SELECT).eq("household_id", h)
        .order("created_at", { ascending: false }).limit(200),
    ]);
    const rows = await withMyReactions(supabase, profile.id, must(res) as unknown as PrayerRow[]);
    return (
      <>
        <PageHeader title={household?.name ?? "가정"} back="/prayers?tab=household" action={newButton} />
        <PrayerList rows={rows} showHousehold={false} empty="아직 올라온 기도제목이 없어요." />
      </>
    );
  }

  let body: React.ReactNode;
  if (tab === "household") {
    const [householdsRes, latestRes] = await Promise.all([
      supabase.from("households").select("id, name").order("name"),
      supabase.from("prayer_requests").select("household_id, content, created_at")
        .order("created_at", { ascending: false }).limit(500),
    ]);
    const households = must(householdsRes);
    const latest = must(latestRes);
    const byHousehold = new Map<string, { content: string; created_at: string; count: number }>();
    for (const p of latest ?? []) {
      const cur = byHousehold.get(p.household_id);
      if (cur) cur.count++;
      else byHousehold.set(p.household_id, { content: p.content, created_at: p.created_at, count: 1 });
    }
    const sorted = [...(households as Household[])].sort((a, b) => {
      if (a.id === profile.household_id) return -1;
      if (b.id === profile.household_id) return 1;
      return (byHousehold.get(b.id)?.created_at ?? "").localeCompare(byHousehold.get(a.id)?.created_at ?? "");
    });
    body = (
      <ul className="space-y-3">
        {sorted.map((hh) => {
          const info = byHousehold.get(hh.id);
          return (
            <li key={hh.id}>
              <Link href={`/prayers?h=${hh.id}`} className="card block">
                <div className="flex items-center justify-between">
                  <span className="font-bold">
                    🏠 {hh.name}
                    {hh.id === profile.household_id && <span className="ml-1 text-[13px] font-normal text-emerald-700">우리 가정</span>}
                  </span>
                  <span className="text-[14px] text-stone-400">{info ? `${info.count}개 · ${timeAgo(info.created_at)}` : "없음"}</span>
                </div>
                {info && <p className="mt-1 line-clamp-2 text-stone-600">{info.content}</p>}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  } else {
    let q = supabase.from("prayer_requests").select(PRAYER_SELECT)
      .order(tab === "answered" ? "answered_at" : "created_at", { ascending: false }).limit(100);
    if (tab === "answered") q = q.eq("answered", true);
    const rows = await withMyReactions(supabase, profile.id, must(await q) as unknown as PrayerRow[]);
    body = (
      <PrayerList
        rows={rows}
        empty={tab === "answered" ? "응답된 기도제목이 여기에 모여요." : "첫 기도제목을 나눠 주세요 🙏"}
      />
    );
  }

  return (
    <>
      <PageHeader title="기도제목" action={newButton} />
      <nav className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "recent" ? "/prayers" : `/prayers?tab=${t.key}`}
            className={`chip ${tab === t.key ? "bg-stone-800 text-white" : "bg-white border border-stone-300 text-stone-600"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {body}
    </>
  );
}

function PrayerList({ rows, empty, showHousehold }: { rows: PrayerRow[]; empty: string; showHousehold?: boolean }) {
  if (!rows.length) return <p className="py-16 text-center text-stone-400">{empty}</p>;
  return (
    <div className="space-y-3">
      {rows.map((p) => (
        <PrayerCard key={p.id} prayer={p} showHousehold={showHousehold} />
      ))}
    </div>
  );
}

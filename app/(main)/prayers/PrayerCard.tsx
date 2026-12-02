import Link from "next/link";
import { ChatIcon, LockIcon } from "@/components/icons";
import { timeAgo } from "@/lib/date";
import type { PrayerRow } from "./queries";
import ReactionButton from "./ReactionButton";

export default function PrayerCard({ prayer, showHousehold = true }: { prayer: PrayerRow; showHousehold?: boolean }) {
  const reactions = prayer.prayer_reactions[0]?.count ?? 0;
  const comments = prayer.prayer_comments[0]?.count ?? 0;
  return (
    <article className="card">
      <Link href={`/prayers/${prayer.id}`} className="block">
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
          {showHousehold && <span className="font-semibold text-emerald-800">{prayer.household?.name}</span>}
          <span className="text-stone-500">{prayer.author?.name}</span>
          <span className="text-stone-400">· {timeAgo(prayer.created_at)}</span>
          {prayer.visibility === "leader" && (
            <span className="chip gap-1 bg-stone-100 px-2 py-0.5 text-[13px] text-stone-600">
              <LockIcon className="h-3.5 w-3.5" /> 목자만
            </span>
          )}
          {prayer.answered && (
            <span className="chip bg-amber-100 px-2 py-0.5 text-[13px] font-semibold text-amber-800">응답됨 ✨</span>
          )}
        </div>
        <p className="line-clamp-6 whitespace-pre-wrap leading-relaxed">{prayer.content}</p>
      </Link>
      <div className="mt-3 flex items-center gap-2">
        <ReactionButton prayerId={prayer.id} reacted={!!prayer.reacted} count={reactions} />
        <Link href={`/prayers/${prayer.id}#comments`} className="chip gap-1 border border-stone-300 bg-white text-stone-600">
          <ChatIcon className="h-4 w-4" /> {comments > 0 ? comments : "댓글"}
        </Link>
      </div>
    </article>
  );
}

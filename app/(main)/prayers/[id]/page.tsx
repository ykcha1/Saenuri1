import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { LockIcon } from "@/components/icons";
import { requireMember } from "@/lib/auth";
import { formatDate, timeAgo } from "@/lib/date";
import { addComment, deleteComment, deletePrayer, setAnswered } from "../actions";
import { PRAYER_SELECT, must, withMyReactions, type PrayerRow } from "../queries";
import ReactionButton from "../ReactionButton";

export default async function PrayerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile, isLeader } = await requireMember();

  const [res, commentsRes, reactorsRes] = await Promise.all([
    supabase.from("prayer_requests").select(PRAYER_SELECT).eq("id", id).maybeSingle(),
    supabase.from("prayer_comments").select("id, content, created_at, author_id, author:profiles(name)")
      .eq("prayer_id", id).order("created_at"),
    supabase.from("prayer_reactions").select("user:profiles(name)").eq("prayer_id", id).order("created_at"),
  ]);
  const data = must(res);
  const comments = must(commentsRes);
  const reactors = must(reactorsRes);
  if (!data) notFound();
  const [prayer] = await withMyReactions(supabase, profile.id, [data as unknown as PrayerRow]);

  const isFamily = prayer.household_id === profile.household_id || prayer.author_id === profile.id;
  const canDelete = prayer.author_id === profile.id || isLeader;
  const names = reactors.map((r) => (r.user as unknown as { name: string } | null)?.name).filter(Boolean);

  return (
    <>
      <PageHeader
        title={prayer.household?.name ?? "기도제목"}
        back="/prayers"
        action={isFamily && (
          <Link href={`/prayers/${id}/edit`} className="text-[15px] font-semibold text-emerald-700">수정</Link>
        )}
      />

      <article className="card">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[15px] text-stone-500">
          <span>{prayer.author?.name}</span>
          <span>· {formatDate(prayer.created_at)}</span>
          {prayer.visibility === "leader" && (
            <span className="chip gap-1 bg-stone-100 px-2 py-0.5 text-[13px]"><LockIcon className="h-3.5 w-3.5" /> 목자만</span>
          )}
        </div>
        <p className="whitespace-pre-wrap text-[18px] leading-relaxed">{prayer.content}</p>
        <div className="mt-4">
          <ReactionButton prayerId={prayer.id} reacted={!!prayer.reacted} count={prayer.prayer_reactions[0]?.count ?? 0} />
          {names.length > 0 && (
            <p className="mt-2 text-[14px] text-stone-500">{names.join(", ")}님이 기도하고 있어요</p>
          )}
        </div>
      </article>

      {/* 기도 응답 */}
      {prayer.answered ? (
        <section className="card mt-3 border-amber-200 bg-amber-50">
          <h2 className="font-bold text-amber-900">✨ 기도 응답</h2>
          {prayer.answered_at && <p className="text-[14px] text-amber-700">{formatDate(prayer.answered_at)}</p>}
          {prayer.answer_note && <p className="mt-2 whitespace-pre-wrap leading-relaxed">{prayer.answer_note}</p>}
          {isFamily && (
            <form action={setAnswered.bind(null, id)} className="mt-3">
              <input type="hidden" name="answered" value="false" />
              <SubmitButton className="text-[14px] text-amber-800 underline" pendingText="…">응답 표시 취소</SubmitButton>
            </form>
          )}
        </section>
      ) : (
        isFamily && (
          <details className="card mt-3">
            <summary className="cursor-pointer font-semibold text-amber-800">✨ 기도 응답을 받았어요</summary>
            <form action={setAnswered.bind(null, id)} className="mt-3 space-y-3">
              <input type="hidden" name="answered" value="true" />
              <textarea name="answer_note" rows={3} maxLength={2000} className="input"
                placeholder="어떻게 응답하셨는지 나눠 주세요 (선택)" />
              <SubmitButton>응답됨으로 표시</SubmitButton>
            </form>
          </details>
        )
      )}

      {/* 댓글 */}
      <section id="comments" className="mt-6">
        <h2 className="mb-2 font-bold">응원 댓글 {comments.length ? comments.length : ""}</h2>
        <ul className="space-y-2">
          {comments.map((c) => (
            <li key={c.id} className="rounded-xl bg-white px-3 py-2 ring-1 ring-stone-200">
              <div className="flex items-center gap-2 text-[14px]">
                <span className="font-semibold">{(c.author as unknown as { name: string } | null)?.name}</span>
                <span className="text-stone-400">{timeAgo(c.created_at)}</span>
                {(c.author_id === profile.id || isLeader) && (
                  <form action={deleteComment.bind(null, c.id, id)} className="ml-auto">
                    <SubmitButton className="text-stone-400" pendingText="…" confirm="댓글을 삭제할까요?">삭제</SubmitButton>
                  </form>
                )}
              </div>
              <p className="whitespace-pre-wrap">{c.content}</p>
            </li>
          ))}
        </ul>
        <form action={addComment.bind(null, id)} className="mt-3 flex gap-2">
          <input name="content" required maxLength={1000} className="input flex-1" placeholder="함께 기도합니다 🙏" />
          <SubmitButton className="btn-primary shrink-0" pendingText="…">등록</SubmitButton>
        </form>
      </section>

      {canDelete && (
        <form action={deletePrayer.bind(null, id)} className="mt-10">
          <SubmitButton className="btn-danger w-full" pendingText="삭제 중…" confirm="이 기도제목을 삭제할까요?">
            기도제목 삭제
          </SubmitButton>
        </form>
      )}
    </>
  );
}

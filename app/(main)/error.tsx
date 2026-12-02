"use client";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card mt-10 space-y-3 text-center">
      <p className="text-lg font-semibold">잠시 문제가 생겼어요 😥</p>
      <p className="text-stone-500">{error.message}</p>
      <button onClick={reset} className="btn-secondary w-full">다시 시도</button>
    </div>
  );
}

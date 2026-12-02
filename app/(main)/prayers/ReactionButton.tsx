"use client";

import { useOptimistic, useTransition } from "react";
import { toggleReaction } from "./actions";

export default function ReactionButton({
  prayerId,
  reacted,
  count,
}: {
  prayerId: string;
  reacted: boolean;
  count: number;
}) {
  const [, start] = useTransition();
  const [state, setState] = useOptimistic({ reacted, count });

  return (
    <button
      type="button"
      onClick={() =>
        start(async () => {
          setState({ reacted: !state.reacted, count: state.count + (state.reacted ? -1 : 1) });
          await toggleReaction(prayerId, state.reacted);
        })
      }
      className={`chip border ${
        state.reacted
          ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-800"
          : "border-stone-300 bg-white text-stone-600"
      }`}
      aria-pressed={state.reacted}
    >
      🙏 {state.reacted ? "기도했어요" : "기도할게요"}
      {state.count > 0 && <span className="ml-1">{state.count}</span>}
    </button>
  );
}

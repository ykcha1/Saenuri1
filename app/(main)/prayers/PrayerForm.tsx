"use client";

import { useActionState } from "react";
import ErrorNote from "@/components/ErrorNote";
import SubmitButton from "@/components/SubmitButton";
import type { FormState } from "./actions";

export default function PrayerForm({
  action,
  initial,
  householdName,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial?: { content: string; visibility: "all" | "leader" };
  householdName: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-5">
      <p className="text-stone-500">
        <span className="font-semibold text-emerald-800">{householdName}</span>의 기도제목으로 올라갑니다.
      </p>
      <div>
        <label className="label" htmlFor="content">기도제목</label>
        <textarea
          id="content"
          name="content"
          required
          maxLength={2000}
          rows={8}
          defaultValue={initial?.content}
          className="input leading-relaxed"
          placeholder={"예)\n1. 아이가 새 학교에 잘 적응하도록\n2. 어머니 수술이 잘 되도록"}
        />
      </div>
      <fieldset>
        <legend className="label">누구에게 보일까요?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { v: "all", t: "목장 전체", d: "모두 함께 기도해요" },
            { v: "leader", t: "🔒 목자만", d: "우리 가정 + 목자님만" },
          ].map((o) => (
            <label key={o.v} className="rounded-xl border border-stone-300 bg-white p-3 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
              <input type="radio" name="visibility" value={o.v}
                defaultChecked={(initial?.visibility ?? "all") === o.v} className="sr-only" />
              <span className="block font-semibold">{o.t}</span>
              <span className="text-[14px] text-stone-500">{o.d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <ErrorNote message={state.error} />
      <SubmitButton>올리기</SubmitButton>
    </form>
  );
}

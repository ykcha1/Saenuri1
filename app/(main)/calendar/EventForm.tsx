"use client";

import { useActionState, useState } from "react";
import ErrorNote from "@/components/ErrorNote";
import SubmitButton from "@/components/SubmitButton";
import { CATEGORY_LABEL, type EventCategory } from "@/lib/types";
import type { FormState } from "./actions";

export type EventFormInitial = {
  title: string;
  category: EventCategory;
  all_day: boolean;
  start: string; // datetime-local 형식 (KST)
  end: string;
  location: string;
  duty: string;
  description: string;
};

export default function EventForm({
  action,
  initial,
  submitLabel = "일정 등록",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: EventFormInitial;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const [allDay, setAllDay] = useState(initial.all_day);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);

  // 하루 종일 ↔ 시간 지정 전환 시 값 형식 맞추기
  const fmt = (v: string, toAllDay: boolean) =>
    !v ? "" : toAllDay ? v.slice(0, 10) : v.length === 10 ? `${v}T19:30` : v;

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="label" htmlFor="title">제목</label>
        <input id="title" name="title" required maxLength={60} defaultValue={initial.title} className="input" placeholder="예: 12월 목장모임" />
      </div>

      <fieldset>
        <legend className="label">종류</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_LABEL) as EventCategory[]).map((c) => (
            <label key={c} className="chip cursor-pointer border border-stone-300 bg-white has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50 has-[:checked]:font-semibold">
              <input type="radio" name="category" value={c} defaultChecked={initial.category === c} className="sr-only" />
              {CATEGORY_LABEL[c]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="all_day" checked={allDay} className="h-5 w-5 accent-emerald-700"
          onChange={(e) => {
            setAllDay(e.target.checked);
            setStart(fmt(start, e.target.checked));
            setEnd(fmt(end, e.target.checked));
          }} />
        하루 종일
      </label>

      <div className="grid gap-3">
        <div>
          <label className="label" htmlFor="start">시작</label>
          <input id="start" name="start" required type={allDay ? "date" : "datetime-local"} value={start}
            onChange={(e) => setStart(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="end">끝 (선택)</label>
          <input id="end" name="end" type={allDay ? "date" : "datetime-local"} value={end} min={start}
            onChange={(e) => setEnd(e.target.value)} className="input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="location">장소</label>
        <input id="location" name="location" maxLength={100} defaultValue={initial.location} className="input" placeholder="예: 김OO 집사님 댁" />
      </div>
      <div>
        <label className="label" htmlFor="duty">담당</label>
        <input id="duty" name="duty" maxLength={300} defaultValue={initial.duty} className="input" placeholder="예: 식사 - 이OO, 찬양 - 박OO" />
      </div>
      <div>
        <label className="label" htmlFor="description">메모</label>
        <textarea id="description" name="description" rows={4} maxLength={2000} defaultValue={initial.description} className="input" />
      </div>

      <ErrorNote message={state.error} />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}

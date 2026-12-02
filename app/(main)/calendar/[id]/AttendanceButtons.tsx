"use client";

import { useOptimistic, useTransition } from "react";
import { ATTENDANCE_LABEL, type AttendanceStatus } from "@/lib/types";
import { setAttendance } from "../actions";

const STYLE: Record<AttendanceStatus, string> = {
  yes: "border-emerald-600 bg-emerald-700 text-white",
  maybe: "border-amber-500 bg-amber-500 text-white",
  no: "border-stone-500 bg-stone-500 text-white",
};

export default function AttendanceButtons({ eventId, mine }: { eventId: string; mine: AttendanceStatus | null }) {
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(mine);
  return (
    <div className="grid grid-cols-3 gap-2">
      {(["yes", "maybe", "no"] as AttendanceStatus[]).map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending}
          onClick={() => start(async () => { setCurrent(s); await setAttendance(eventId, s); })}
          className={`rounded-xl border py-3 font-semibold ${current === s ? STYLE[s] : "border-stone-300 bg-white text-stone-600"}`}
        >
          {ATTENDANCE_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

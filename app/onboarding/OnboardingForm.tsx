"use client";

import { useState } from "react";
import ErrorNote from "@/components/ErrorNote";
import { createClient } from "@/lib/supabase/client";
import type { Household } from "@/lib/types";

const NEW = "__new__";

export default function OnboardingForm() {
  const [code, setCode] = useState("");
  const [households, setHouseholds] = useState<Household[] | null>(null);
  const [choice, setChoice] = useState<string>(NEW);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function checkCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    const { data, error } = await createClient().rpc("households_for_code", { p_code: code });
    setLoading(false);
    if (error) {
      setError("초대 코드가 올바르지 않아요. 다시 확인해 주세요.");
      return;
    }
    setHouseholds(data as Household[]);
    setChoice((data as Household[]).length ? "" : NEW);
  }

  async function join(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!choice) {
      setError("우리 가정을 선택해 주세요.");
      return;
    }
    setLoading(true);
    setError(undefined);
    const { error } = await createClient().rpc("join_group", {
      p_code: code,
      p_name: String(form.get("name")),
      p_household_id: choice === NEW ? null : choice,
      p_new_household: choice === NEW ? String(form.get("newHousehold") ?? "") : null,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    window.location.assign("/");
  }

  if (!households) {
    return (
      <form onSubmit={checkCode} className="space-y-4">
        <div>
          <label className="label" htmlFor="code">초대 코드</label>
          <input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
            maxLength={12}
            autoCapitalize="characters"
            className="input text-center text-2xl tracking-[0.3em]"
            placeholder="ABC123"
          />
        </div>
        <ErrorNote message={error} />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "확인 중…" : "확인"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={join} className="space-y-5">
      <div>
        <label className="label" htmlFor="name">내 이름 (목장에서 불리는 이름)</label>
        <input id="name" name="name" required maxLength={20} className="input" placeholder="예: 김은혜 집사" />
      </div>

      <fieldset>
        <legend className="label">우리 가정</legend>
        <div className="space-y-2">
          {households.map((h) => (
            <label key={h.id} className="flex items-center gap-3 rounded-xl border border-stone-300 bg-white px-3 py-3 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
              <input type="radio" name="household" value={h.id} checked={choice === h.id}
                onChange={() => setChoice(h.id)} className="h-5 w-5 accent-emerald-700" />
              {h.name}
            </label>
          ))}
          <label className="flex items-center gap-3 rounded-xl border border-stone-300 bg-white px-3 py-3 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
            <input type="radio" name="household" value={NEW} checked={choice === NEW}
              onChange={() => setChoice(NEW)} className="h-5 w-5 accent-emerald-700" />
            ➕ 새 가정 만들기
          </label>
        </div>
      </fieldset>

      {choice === NEW && (
        <div>
          <label className="label" htmlFor="newHousehold">새 가정 이름</label>
          <input id="newHousehold" name="newHousehold" required maxLength={40} className="input" placeholder="예: 김은혜 집사님 가정" />
        </div>
      )}

      <ErrorNote message={error} />
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "가입 중…" : "목장 가입하기"}
      </button>
    </form>
  );
}

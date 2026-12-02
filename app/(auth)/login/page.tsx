"use client";

import Link from "next/link";
import { useState } from "react";
import ErrorNote from "@/components/ErrorNote";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError(undefined);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    setLoading(false);
    if (error) {
      setError(
        error.message.includes("Email not confirmed")
          ? "이메일 인증이 아직 안 되었어요. 메일함을 확인해 주세요."
          : "이메일 또는 비밀번호가 맞지 않아요.",
      );
      return;
    }
    // 로그인 상태가 바뀌었으니 화면 캐시 없이 새로 불러옵니다.
    window.location.assign("/");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">이메일</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">비밀번호</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <ErrorNote message={error} />
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "로그인 중…" : "로그인"}
      </button>
      <p className="text-center text-stone-500">
        처음이신가요?{" "}
        <Link href="/signup" className="font-semibold text-emerald-700">회원가입</Link>
      </p>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import ErrorNote from "@/components/ErrorNote";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("password2"))) {
      setError("비밀번호가 서로 달라요.");
      return;
    }
    setLoading(true);
    setError(undefined);
    const { data, error } = await createClient().auth.signUp({
      email: String(form.get("email")).trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` },
    });
    setLoading(false);
    if (error) {
      setError(
        error.message.includes("already registered")
          ? "이미 가입된 이메일이에요. 로그인해 주세요."
          : error.message.includes("Password")
            ? "비밀번호는 6자 이상으로 해 주세요."
            : `가입하지 못했어요: ${error.message}`,
      );
      return;
    }
    if (data.session) {
      window.location.assign("/onboarding");
    } else {
      setCheckEmail(true);
    }
  }

  if (checkEmail) {
    return (
      <div className="card space-y-3 text-center">
        <p className="text-lg font-semibold">📧 메일함을 확인해 주세요</p>
        <p className="text-stone-600">보내드린 인증 메일의 링크를 누르면 가입이 이어집니다.</p>
        <Link href="/login" className="btn-secondary w-full">로그인 화면으로</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">이메일</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">비밀번호 (6자 이상)</label>
        <input id="password" name="password" type="password" minLength={6} autoComplete="new-password" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password2">비밀번호 확인</label>
        <input id="password2" name="password2" type="password" minLength={6} autoComplete="new-password" required className="input" />
      </div>
      <ErrorNote message={error} />
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "가입 중…" : "다음"}
      </button>
      <p className="text-center text-stone-500">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-semibold text-emerald-700">로그인</Link>
      </p>
    </form>
  );
}

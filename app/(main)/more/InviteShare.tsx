"use client";

import { useState } from "react";

export default function InviteShare({ code, groupName }: { code: string; groupName: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.origin;
    const text = `[${groupName}] 목장 앱에 초대합니다 🙏\n\n1) 아래 주소로 들어가 회원가입\n2) 초대 코드 입력: ${code}\n\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: groupName, text });
        return;
      } catch {
        /* 취소 시 복사로 대체하지 않음 */
        return;
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center gap-3">
      <span className="flex-1 rounded-xl bg-stone-100 py-3 text-center text-2xl font-bold tracking-[0.3em]">{code}</span>
      <button type="button" onClick={share} className="btn-primary">
        {copied ? "복사됨 ✓" : "초대 보내기"}
      </button>
    </div>
  );
}

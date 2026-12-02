import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { requireMember } from "@/lib/auth";
import type { Household, Profile } from "@/lib/types";
import {
  addHousehold, deleteHousehold, regenerateCode, removeMember, renameHousehold,
  signOut, updateGroupName, updateMember, updateMyProfile,
} from "./actions";
import InviteShare from "./InviteShare";
import { must } from "../prayers/queries";

export default async function MorePage() {
  const { supabase, profile, isLeader } = await requireMember();
  const [{ data: settings }, householdsRes, membersRes] = await Promise.all([
    supabase.from("settings").select("group_name, invite_code").maybeSingle(),
    supabase.from("households").select("id, name").order("name"),
    supabase.from("profiles").select("id, name, household_id, role, birthday").order("name"),
  ]);
  const households = must(householdsRes) as Household[];
  const members = must(membersRes) as Profile[];
  const householdName = (id: string | null) => households.find((h) => h.id === id)?.name ?? "가정 없음";

  return (
    <>
      <PageHeader title="더보기" />

      <div className="space-y-6">
        <Section title="내 정보">
          <form action={updateMyProfile} className="card space-y-4">
            <Field label="이름">
              <input name="name" required maxLength={20} defaultValue={profile.name} className="input" />
            </Field>
            <Field label="우리 가정">
              <HouseholdSelect households={households} value={profile.household_id} />
            </Field>
            <Field label="생일 (달력에 🎂로 표시돼요)">
              <input name="birthday" type="date" defaultValue={profile.birthday ?? ""} className="input" />
            </Field>
            <SubmitButton>저장</SubmitButton>
          </form>
        </Section>

        <Section title="목장 식구 초대">
          <div className="card space-y-3">
            <p className="text-[15px] text-stone-500">초대 코드를 카톡으로 보내 주세요. 코드를 아는 사람만 가입할 수 있어요.</p>
            <InviteShare code={settings?.invite_code ?? ""} groupName={settings?.group_name ?? "목장"} />
            {isLeader && (
              <form action={regenerateCode}>
                <SubmitButton className="text-[14px] text-stone-500 underline" pendingText="…"
                  confirm="새 코드를 만들면 예전 코드로는 가입할 수 없어요. 계속할까요?">
                  초대 코드 새로 만들기
                </SubmitButton>
              </form>
            )}
          </div>
        </Section>

        <Section title={`목장 식구 ${members.length}명`}>
          <ul className="card divide-y divide-stone-100 p-0">
            {members.map((m) => (
              <li key={m.id} className="px-4 py-3">
                {isLeader ? (
                  <details>
                    <summary className="flex cursor-pointer items-center gap-2">
                      <MemberLine m={m} household={householdName(m.household_id)} />
                    </summary>
                    <form action={updateMember.bind(null, m.id)} className="mt-3 space-y-3">
                      <Field label="가정"><HouseholdSelect households={households} value={m.household_id} /></Field>
                      <Field label="역할">
                        <select name="role" defaultValue={m.role} className="input">
                          <option value="member">목원</option>
                          <option value="leader">목자 (관리자)</option>
                        </select>
                      </Field>
                      <SubmitButton>저장</SubmitButton>
                    </form>
                    {m.id !== profile.id && (
                      <form action={removeMember.bind(null, m.id)} className="mt-2">
                        <SubmitButton className="btn-danger w-full" pendingText="…"
                          confirm={`${m.name}님을 목장에서 내보낼까요? (작성한 기도제목도 함께 삭제됩니다)`}>
                          목장에서 내보내기
                        </SubmitButton>
                      </form>
                    )}
                  </details>
                ) : (
                  <div className="flex items-center gap-2"><MemberLine m={m} household={householdName(m.household_id)} /></div>
                )}
              </li>
            ))}
          </ul>
        </Section>

        {isLeader && (
          <Section title="목자 설정">
            <div className="card space-y-5">
              <form action={updateGroupName} className="space-y-2">
                <Field label="목장 이름">
                  <div className="flex gap-2">
                    <input name="group_name" required maxLength={40} defaultValue={settings?.group_name} className="input" />
                    <SubmitButton className="btn-secondary shrink-0" pendingText="…">저장</SubmitButton>
                  </div>
                </Field>
              </form>

              <div>
                <p className="label">가정 관리</p>
                <ul className="space-y-2">
                  {households.map((h) => (
                    <li key={h.id} className="flex gap-2">
                      <form action={renameHousehold.bind(null, h.id)} className="flex flex-1 gap-2">
                        <input name="name" required maxLength={40} defaultValue={h.name} className="input" />
                        <SubmitButton className="btn-secondary shrink-0 px-3" pendingText="…">저장</SubmitButton>
                      </form>
                      <form action={deleteHousehold.bind(null, h.id)}>
                        <SubmitButton className="btn-danger px-3" pendingText="…"
                          confirm={`'${h.name}'을(를) 삭제할까요? 이 가정의 기도제목도 모두 삭제됩니다.`}>
                          삭제
                        </SubmitButton>
                      </form>
                    </li>
                  ))}
                </ul>
                <form action={addHousehold} className="mt-3 flex gap-2">
                  <input name="name" required maxLength={40} placeholder="새 가정 이름" className="input" />
                  <SubmitButton className="btn-primary shrink-0" pendingText="…">추가</SubmitButton>
                </form>
              </div>
            </div>
          </Section>
        )}

        <form action={signOut}>
          <SubmitButton className="btn-secondary w-full" pendingText="…">로그아웃</SubmitButton>
        </form>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function HouseholdSelect({ households, value }: { households: Household[]; value: string | null }) {
  return (
    <select name="household_id" defaultValue={value ?? ""} className="input">
      <option value="">가정 없음</option>
      {households.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
    </select>
  );
}

function MemberLine({ m, household }: { m: Profile; household: string }) {
  return (
    <>
      <span className="font-semibold">{m.name}</span>
      {m.role === "leader" && <span className="chip bg-emerald-100 px-2 py-0.5 text-[13px] text-emerald-800">목자</span>}
      <span className="ml-auto text-[14px] text-stone-500">{household}</span>
    </>
  );
}

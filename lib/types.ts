export type Role = "leader" | "member";

export type Profile = {
  id: string;
  name: string;
  household_id: string | null;
  role: Role;
  birthday: string | null;
};

export type Household = { id: string; name: string };

export type PrayerRequest = {
  id: string;
  household_id: string;
  author_id: string;
  content: string;
  visibility: "all" | "leader";
  answered: boolean;
  answer_note: string | null;
  answered_at: string | null;
  created_at: string;
  updated_at: string;
};

export type EventCategory = "meeting" | "church" | "birthday" | "etc";

export type ChurchEvent = {
  id: string;
  title: string;
  category: EventCategory;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location: string | null;
  duty: string | null;
  description: string | null;
};

export type AttendanceStatus = "yes" | "no" | "maybe";

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  meeting: "목장모임",
  church: "교회행사",
  birthday: "생일·기념일",
  etc: "기타",
};

export const CATEGORY_COLOR: Record<EventCategory, string> = {
  meeting: "bg-emerald-500",
  church: "bg-sky-500",
  birthday: "bg-rose-400",
  etc: "bg-stone-400",
};

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  yes: "참석",
  maybe: "미정",
  no: "불참",
};

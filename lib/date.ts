// 모든 날짜는 한국 시간(Asia/Seoul) 기준으로 표시합니다.
export const TZ = "Asia/Seoul";
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function parts(d: Date) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return {
    y: Number(get("year")),
    m: Number(get("month")),
    d: Number(get("day")),
    hh: Number(get("hour")),
    mm: Number(get("minute")),
    wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12-02" (한국 날짜) */
export function ymd(date: Date | string) {
  const p = parts(new Date(date));
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

export function todayYmd() {
  return ymd(new Date());
}

/** "12월 2일 (수)" */
export function formatDate(date: Date | string) {
  const p = parts(new Date(date));
  return `${p.m}월 ${p.d}일 (${WEEKDAYS[p.wd]})`;
}

/** "오후 7:30" */
export function formatTime(date: Date | string) {
  const p = parts(new Date(date));
  const ampm = p.hh < 12 ? "오전" : "오후";
  const h = p.hh % 12 === 0 ? 12 : p.hh % 12;
  return `${ampm} ${h}:${pad(p.mm)}`;
}

export function formatEventWhen(e: { starts_at: string; ends_at: string | null; all_day: boolean }) {
  const start = formatDate(e.starts_at);
  if (e.all_day) {
    if (e.ends_at && ymd(e.ends_at) !== ymd(e.starts_at)) return `${start} ~ ${formatDate(e.ends_at)}`;
    return `${start} 하루 종일`;
  }
  let s = `${start} ${formatTime(e.starts_at)}`;
  if (e.ends_at) {
    s += ymd(e.ends_at) === ymd(e.starts_at)
      ? ` ~ ${formatTime(e.ends_at)}`
      : ` ~ ${formatDate(e.ends_at)} ${formatTime(e.ends_at)}`;
  }
  return s;
}

/** "방금 전", "3시간 전", "12월 2일" */
export function timeAgo(date: Date | string) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}일 전`;
  return formatDate(date);
}

/** <input type="datetime-local"> 값 → ISO (한국 시간으로 해석) */
export function kstLocalToIso(local: string) {
  return new Date(`${local}:00+09:00`).toISOString();
}

/** ISO → <input type="datetime-local"> 값 (한국 시간) */
export function isoToKstLocal(iso: string) {
  const p = parts(new Date(iso));
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.hh)}:${pad(p.mm)}`;
}

/** 달력 그리기용: 해당 월의 날짜 칸 (앞뒤 빈칸은 null) */
export function monthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** 한국 시간 기준 해당 월의 시작/끝 ISO */
export function monthRangeIso(year: number, month: number) {
  const start = new Date(`${year}-${pad(month)}-01T00:00:00+09:00`);
  const ny = month === 12 ? year + 1 : year;
  const nm = month === 12 ? 1 : month + 1;
  const end = new Date(`${ny}-${pad(nm)}-01T00:00:00+09:00`);
  return { start: start.toISOString(), end: end.toISOString() };
}

export function shiftMonth(year: number, month: number, delta: number) {
  const idx = year * 12 + (month - 1) + delta;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
}

export const WEEKDAY_LABELS = WEEKDAYS;

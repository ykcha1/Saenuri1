import Link from "next/link";
import { formatEventWhen } from "@/lib/date";
import { CATEGORY_COLOR, CATEGORY_LABEL, type ChurchEvent } from "@/lib/types";
import { PinIcon } from "./icons";

export default function EventItem({ event }: { event: ChurchEvent }) {
  return (
    <Link href={`/calendar/${event.id}`} className="card flex gap-3">
      <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${CATEGORY_COLOR[event.category]}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="truncate font-bold">{event.title}</span>
          <span className="shrink-0 text-[13px] text-stone-400">{CATEGORY_LABEL[event.category]}</span>
        </div>
        <p className="text-[15px] text-stone-600">{formatEventWhen(event)}</p>
        {event.location && (
          <p className="flex items-center gap-1 text-[15px] text-stone-500">
            <PinIcon className="h-4 w-4" /> {event.location}
          </p>
        )}
      </div>
    </Link>
  );
}

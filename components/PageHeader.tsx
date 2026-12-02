import Link from "next/link";
import { BackIcon } from "./icons";

export default function PageHeader({
  title,
  back,
  action,
}: {
  title: string;
  back?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-2 border-b border-stone-200 bg-stone-50/95 px-4 py-3 backdrop-blur">
      {back && (
        <Link href={back} className="-ml-2 rounded-full p-1 text-stone-600" aria-label="뒤로">
          <BackIcon />
        </Link>
      )}
      <h1 className="flex-1 truncate text-xl font-bold">{title}</h1>
      {action}
    </header>
  );
}

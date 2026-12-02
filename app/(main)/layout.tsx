import BottomNav from "@/components/BottomNav";
import { requireMember } from "@/lib/auth";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requireMember();
  return (
    <>
      <main className="mx-auto min-h-dvh max-w-md px-4 pb-28">{children}</main>
      <BottomNav />
    </>
  );
}

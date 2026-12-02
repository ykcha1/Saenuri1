export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-700 text-3xl text-white">
          ✝
        </div>
        <h1 className="text-2xl font-bold">새누리 목장</h1>
        <p className="mt-1 text-stone-500">함께 기도하고 함께 걸어요</p>
      </div>
      {children}
    </main>
  );
}

export default function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[15px] text-rose-700">
      {message}
    </p>
  );
}

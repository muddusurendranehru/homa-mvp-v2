export default function AccessDenied({ title, message }: { title: string; message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b1b33] px-4 text-white">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-white/70">{message}</p>
        <a href="/auth" className="mt-6 inline-block text-[#25D366] underline">
          Go to sign in
        </a>
      </div>
    </main>
  )
}

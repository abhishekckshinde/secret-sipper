import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream px-6 text-center"
    >
      <h1 className="gradient-title m-0 text-title">Nothing under this wrapping</h1>
      <p className="m-0">That page doesn&apos;t exist.</p>
      <Link href="/" className="font-bold underline underline-offset-4">
        Back to the game
      </Link>
    </main>
  );
}

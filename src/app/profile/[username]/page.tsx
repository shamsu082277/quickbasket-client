import { Suspense } from "react";
import { PublicProfileView } from "@/features/auth";

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          aria-label="Loading public profile"
          className="grid min-h-screen place-items-center bg-canvas px-4 text-sm text-ink-muted"
        >
          <p role="status">Loading public profile...</p>
        </main>
      }
    >
      <PublicProfilePageContent params={params} />
    </Suspense>
  );
}

async function PublicProfilePageContent({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <PublicProfileView username={username} />;
}

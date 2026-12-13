import { Suspense } from "react";
import { ResearchWorkspaceClient } from "@/components/workspace/ResearchWorkspaceClient";

async function ProjectWorkspaceResolver({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResearchWorkspaceClient projectId={id} />;
}

export default function ProjectWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-9 w-72 animate-pulse rounded bg-[var(--bg-secondary)]" />
          <div className="h-80 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <ProjectWorkspaceResolver params={params} />
    </Suspense>
  );
}

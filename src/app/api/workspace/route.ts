import { NextResponse } from "next/server";
import { auth, isNeonAuthConfigured } from "@/lib/auth/server";
import {
  isNeonDatabaseConfigured,
  loadWorkspaceFromNeon,
  saveWorkspaceToNeon,
  seedUserWorkspaceInNeon,
  type WorkspaceSnapshot,
} from "@/lib/db";

async function getAuthenticatedUser() {
  if (!isNeonAuthConfigured()) return null;
  try {
    const { data: session } = await auth.getSession();
    return session?.user ?? null;
  } catch {
    return null;
  }
}

export async function GET() {
  if (!isNeonDatabaseConfigured()) {
    return NextResponse.json({ neonReady: false, workspace: null });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const workspace = await loadWorkspaceFromNeon(
      user.id,
      user.email || "",
      user.name || user.email?.split("@")[0] || "Researcher"
    );
    return NextResponse.json({ neonReady: true, workspace });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to load workspace from Neon.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!isNeonDatabaseConfigured()) {
    return NextResponse.json({ neonReady: false });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { workspace?: WorkspaceSnapshot };
    if (!body?.workspace) {
      return NextResponse.json({ error: "Missing workspace payload" }, { status: 400 });
    }
    await saveWorkspaceToNeon(user.id, body.workspace);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to save workspace to Neon.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isNeonDatabaseConfigured()) {
    return NextResponse.json({ neonReady: false });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      preserveAiSettings?: WorkspaceSnapshot["settings"]["ai"];
    };
    if (body.action === "reset") {
      const workspace = await seedUserWorkspaceInNeon(
        user.id,
        user.email || "",
        user.name || user.email?.split("@")[0] || "Researcher",
        body.preserveAiSettings
      );
      return NextResponse.json({ ok: true, workspace });
    }
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Action failed" },
      { status: 500 }
    );
  }
}

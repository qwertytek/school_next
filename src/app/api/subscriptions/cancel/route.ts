import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { courseId } = await req.json();
  if (!courseId) {
    return NextResponse.json({ error: "Missing courseId" }, { status: 400 });
  }

  // Find active subscription
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: session.user.id,
      courseId,
      status: "ACTIVE",
    },
  });
  if (!subscription) {
    return NextResponse.json({ error: "No active subscription found" }, { status: 404 });
  }

  // Cancel subscription (set status to CANCELED)
  await prisma.subscription.update({
    where: { id: subscription.id },
    data: { status: "CANCELED" },
  });

  return NextResponse.json({ success: true });
}

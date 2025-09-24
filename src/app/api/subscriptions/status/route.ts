import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  if (!courseId) {
    return NextResponse.json({ error: "Missing courseId" }, { status: 400 });
  }

  // Find active subscription for user and course
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: session.user.id,
      courseId,
  status: "ACTIVE",
    },
  });

  return NextResponse.json({
    active: !!subscription,
    subscription,
  });
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasRole } from "../utils/roleUtils";

export function withAuthorization(handler: Function, allowedRoles: string[]) {
  return async (req: any, ...rest: any[]) => {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasRole(session.user, allowedRoles)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    return handler(req, ...rest, session.user);
  };
}

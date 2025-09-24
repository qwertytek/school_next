export function hasRole(user: { role?: string }, allowedRoles: string[]) {
  if (!user.role) return false;
  return allowedRoles.includes(user.role);
}

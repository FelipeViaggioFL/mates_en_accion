import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/identity";
import { getGroupBySlug, isGroupMember } from "@/lib/groups";

interface Props {
  params: { slug: string };
  children: React.ReactNode;
}

// Validates group existence and membership on every request.
// If invalid, redirects to groups list.
export default async function GroupLayout({ params, children }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const group = await getGroupBySlug(params.slug);
  if (!group) redirect("/groups");

  const isMember = await isGroupMember(group.id, user.id);
  if (!isMember) redirect("/groups");

  return <>{children}</>;
}

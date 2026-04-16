import { redirect } from "next/navigation";

// The home page redirects to the groups list.
// Auth check happens in middleware — unauthenticated users go to /login.
export default function HomePage() {
  redirect("/groups");
}

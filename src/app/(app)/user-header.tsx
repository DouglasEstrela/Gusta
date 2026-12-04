import { redirect } from "next/navigation";
import { ProfileMenu } from "@/app/(app)/profile-menu";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function UserHeader() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/entrar?proximo=%2F");
  }

  return <ProfileMenu displayName={user.displayName} />;
}

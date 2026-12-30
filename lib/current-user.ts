import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";

/** The signed-in user, as the app shell shows them. */
export type ShellUser = {
  username: string | null;
  name: string | null;
  email: string;
  image: string | null;
  isAdmin: boolean;
};

/** Load the signed-in user for the app shell, or send the visitor to sign in. */
export async function getShellUser(): Promise<ShellUser> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      username: true,
      name: true,
      email: true,
      image: true,
      avatarUrl: true,
      role: true,
    },
  });
  if (!user) redirect("/login");

  return {
    username: user.username,
    name: user.name,
    email: user.email,
    image: user.avatarUrl ?? user.image,
    isAdmin: user.role === "ADMIN",
  };
}

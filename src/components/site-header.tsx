import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Masthead } from "./masthead";

export async function SiteHeader() {
  const session = await getSession();
  const count = session ? await db.cartItem.count({ where: { userId: session.uid } }) : 0;
  return <Masthead name={session?.name} admin={session?.role === "ADMIN"} count={count} />;
}

import { type NextRequest, NextResponse } from "next/server";

import { customDomainsEnabled, hostnameOf } from "@/lib/custom-domain";
import { db } from "@/lib/db";
import { isProfilePublic } from "@/lib/profile";

/**
 * Tells the reverse proxy whether to issue a certificate for a domain (Caddy's
 * `on_demand_tls` `ask` endpoint: 200 = yes, anything else = no). Without it,
 * anyone could point a domain here and use up the certificate rate limits.
 */
export async function GET(req: NextRequest) {
  const domain = hostnameOf(req.nextUrl.searchParams.get("domain") ?? "");
  const allowed = customDomainsEnabled() && domain !== "" && (await isServed(domain));

  return new NextResponse(allowed ? "OK" : "Not found", {
    status: allowed ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}

async function isServed(domain: string): Promise<boolean> {
  const match = await db.customDomain.findUnique({
    where: { verifiedDomain: domain },
    select: { user: { select: { suspended: true } } },
  });
  return match !== null && isProfilePublic(match.user);
}

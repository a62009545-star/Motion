import { searchEntries } from "@/lib/docs";

export const dynamic = "force-static";

export const GET = () => Response.json(searchEntries());

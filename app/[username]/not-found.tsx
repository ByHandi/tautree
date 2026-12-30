import { PageNotFound } from "@/components/page-not-found";

/** Also shown for suspended accounts, so it doesn't promise that the username is free. */
export default function ProfileNotFound() {
  return <PageNotFound description="Nobody has a page at this address right now." />;
}

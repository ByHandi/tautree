"use client";

import {
  type FormEvent,
  startTransition,
  useActionState,
  useEffect,
  useState,
  useTransition,
} from "react";
import { toast } from "sonner";

import {
  type DomainFormState,
  addCustomDomain,
  removeCustomDomain,
  verifyCustomDomain,
} from "./actions";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Icon from "@/components/ui/icon";
import InputText from "@/components/ui/input-text";
import { Spinner } from "@/components/ui/spinner";
import { DOMAIN_MAX } from "@/lib/custom-domain";

export type DomainConnection = {
  domain: string;
  verified: boolean;
  recordName: string;
  recordValue: string;
};

type Props = {
  /** The instance's own hostname, for display. */
  appHost: string;
  /** Hostname the user's CNAME record points to. */
  cnameTarget: string;
  connection: DomainConnection | null;
};

/** Connect a domain the user owns to their public page. */
export function CustomDomainManager({ appHost, cnameTarget, connection }: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">Custom domain</p>
        <p className="text-xs text-muted-foreground">
          Show your page on a domain you own. Your {appHost} link keeps working.
        </p>
      </div>

      {connection ? (
        <ConnectedDomain cnameTarget={cnameTarget} connection={connection} />
      ) : (
        <AddDomainForm />
      )}
    </div>
  );
}

function AddDomainForm() {
  const [state, formAction, isPending] = useActionState<DomainFormState, FormData>(
    addCustomDomain,
    undefined,
  );

  // Not `<form action>`: React would clear the input when validation fails.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex items-start gap-2">
        <div className="flex-1">
          <InputText
            name="domain"
            placeholder="links.example.com"
            required
            maxLength={DOMAIN_MAX}
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Domain"
          />
        </div>
        <Button type="submit" variant="outline" disabled={isPending}>
          {isPending ? <Spinner /> : <Icon name="plus" />}
          Add
        </Button>
      </form>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </>
  );
}

function ConnectedDomain({
  cnameTarget,
  connection,
}: {
  cnameTarget: string;
  connection: DomainConnection;
}) {
  const { domain, verified, recordName, recordValue } = connection;
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [isVerifying, startVerify] = useTransition();
  const [isRemoving, startRemove] = useTransition();

  // A new state from the server makes an old lookup error stale.
  useEffect(() => setError(undefined), [verified]);

  function handleVerify() {
    startVerify(async () => {
      const result = await verifyCustomDomain();
      setError(result?.error);
      if (result?.ok) toast.success("Domain verified.");
    });
  }

  function handleRemove() {
    startRemove(async () => {
      await removeCustomDomain();
      setConfirming(false);
      toast.success("Domain removed.");
    });
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border bg-card p-2.5">
        <Icon name="globe" className="size-5 shrink-0 text-muted-foreground" />
        <div className="flex min-w-0 flex-1 flex-col">
          {verified ? (
            <a
              href={`https://${domain}`}
              target="_blank"
              rel="noreferrer noopener"
              className="truncate text-sm font-medium underline-offset-4 hover:underline"
            >
              {domain}
            </a>
          ) : (
            <span className="truncate text-sm font-medium">{domain}</span>
          )}
          <span className="text-xs text-muted-foreground">
            {verified ? "Verified" : "Waiting for DNS verification"}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setConfirming(true)}
          aria-label="Remove domain"
        >
          <Icon name="trash-2" />
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {verified
          ? "Keep this record at your DNS provider so the domain keeps pointing here."
          : "Add both records at your DNS provider, then verify. TXT proves the domain is yours, CNAME sends visitors here."}
      </p>

      <div className="flex flex-col gap-2">
        {!verified && <DnsRecord type="TXT" name={recordName} value={recordValue} />}
        <DnsRecord type="CNAME" name={domain} value={cnameTarget} />
      </div>

      <p className="text-xs text-muted-foreground">
        For a root domain like example.com, use an ALIAS or ANAME record instead of CNAME, or an A
        record with this server’s IP address.
      </p>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {!verified && (
        <div className="flex justify-end">
          <Button type="button" onClick={handleVerify} disabled={isVerifying}>
            {isVerifying && <Spinner />}
            Verify
          </Button>
        </div>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove domain?</DialogTitle>
            <DialogDescription>
              {domain} will stop showing your page. To use it again you’ll need to verify it with a
              new record.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleRemove}
              disabled={isRemoving}
            >
              {isRemoving && <Spinner />}
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DnsRecord({ type, name, value }: { type: "TXT" | "CNAME"; name: string; value: string }) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-lg border bg-muted/40 p-3 text-xs">
      <dt className="text-muted-foreground">Type</dt>
      <dd className="font-medium">{type}</dd>
      <dt className="text-muted-foreground">Name</dt>
      <CopyValue label={`${type} name`} value={name} />
      <dt className="text-muted-foreground">Value</dt>
      <CopyValue label={`${type} value`} value={value} />
    </dl>
  );
}

function CopyValue({ label, value }: { label: string; value: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy");
    }
  }

  return (
    <dd className="flex items-center gap-1">
      <code className="min-w-0 flex-1 break-all font-mono">{value}</code>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={copy}
        aria-label={`Copy ${label}`}
      >
        <Icon name="copy" />
      </Button>
    </dd>
  );
}

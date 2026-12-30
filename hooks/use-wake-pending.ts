import * as React from "react";

/**
 * Keep re-rendering while a server action is pending.
 *
 * In Next.js 15.5, React sometimes isn't woken up when the action's response arrives: the change
 * is saved, but the button keeps spinning and the page keeps its old content until something else
 * on the page updates. Any update gets it going again, so make one.
 */
export function useWakePending(isPending: boolean) {
  const [, wake] = React.useReducer((count: number) => count + 1, 0);

  React.useEffect(() => {
    if (!isPending) return;
    const interval = setInterval(wake, 250);
    return () => clearInterval(interval);
  }, [isPending]);
}

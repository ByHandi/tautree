/**
 * The line from a header above, curving off to one link like the branches in the logo. Goes in a
 * `relative` row with room for it at the left (`pl-7`).
 */
export function Branch({ isLast }: { isLast: boolean }) {
  return (
    <span aria-hidden>
      <span className="absolute top-0 left-2 h-[calc(50%+0.25rem)] w-5 rounded-bl-2xl border-b-2 border-l-2 border-input" />
      {!isLast && <span className="absolute inset-y-0 left-2 border-l-2 border-input" />}
    </span>
  );
}

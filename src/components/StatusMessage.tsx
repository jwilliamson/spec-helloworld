interface Props {
  message: string | null;
}

/** The aria-live status area (ui.md "Layout" item 2). Always rendered so it is announced. */
export function StatusMessage({ message }: Props) {
  return (
    <div className="status" aria-live="polite" role="status">
      {message ?? ""}
    </div>
  );
}

import { cn } from "@/lib/utils";

interface ReleaseNotesProps {
  /** Raw multi-line release notes / description. */
  content: string;
  className?: string;
}

/**
 * Renders free-form release notes nicely.
 *
 * Lines that already start with a bullet (`•`, `-`, `*`) are shown as list
 * items; other lines become plain paragraphs. Blank lines are preserved as
 * spacing. This keeps the uploader's formatting intact without forcing a
 * particular markdown dialect.
 */
export function ReleaseNotes({ content, className }: ReleaseNotesProps) {
  if (!content?.trim()) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        No release notes provided.
      </p>
    );
  }

  const lines = content.split(/\r?\n/);
  const bulletRe = /^\s*([•\-*])\s+(.*)$/;

  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: number) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul
        key={`ul-${key}`}
        className="my-1 space-y-1.5 text-sm text-muted-foreground"
      >
        {listBuffer.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>,
    );
    listBuffer = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const m = line.match(bulletRe);
    if (m) {
      listBuffer.push(m[2]);
      return;
    }
    flushList(idx);
    if (line.trim() === "") {
      // blank line — small gap
      blocks.push(<div key={`sp-${idx}`} className="h-1.5" />);
    } else {
      blocks.push(
        <p key={`p-${idx}`} className="text-sm leading-relaxed text-muted-foreground">
          {line}
        </p>,
      );
    }
  });
  flushList(lines.length);

  return <div className={cn("space-y-1", className)}>{blocks}</div>;
}

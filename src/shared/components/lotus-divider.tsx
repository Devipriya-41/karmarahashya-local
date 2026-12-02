import Image from "next/image";

const LOTUS_SRC = "/lotus.svg";

const HEADING_DIVIDER_CLASS =
  "mx-auto mt-5 flex items-center justify-center gap-2";
const HEADING_LINE_CLASS = "h-px w-8 bg-[#C8321D]/60 sm:w-12";

const MANUSCRIPT_DIVIDER_CLASS =
  "mx-auto my-3 flex w-32 items-center justify-center gap-2";
const MANUSCRIPT_START_LINE_CLASS =
  "h-px flex-1 bg-gradient-to-r from-transparent to-[#B94A22]/45";
const MANUSCRIPT_END_LINE_CLASS =
  "h-px flex-1 bg-gradient-to-r from-[#B94A22]/45 to-transparent";
const MANUSCRIPT_DIAMOND_CLASS = "size-1 rotate-45 border border-[#C65B24]/60";

interface LotusIconProps {
  size?: number;
  className?: string;
}

export function LotusIcon({ size = 28, className = "shrink-0" }: LotusIconProps) {
  return (
    <Image
      src={LOTUS_SRC}
      alt=""
      width={size}
      height={size}
      unoptimized
      draggable={false}
      className={className}
    />
  );
}

interface LotusDividerProps {
  variant?: "heading" | "manuscript";
  className?: string;
  lineClassName?: string;
  startLineClassName?: string;
  endLineClassName?: string;
  iconSize?: number;
  iconClassName?: string;
}

export function LotusDivider({
  variant = "heading",
  className,
  lineClassName,
  startLineClassName,
  endLineClassName,
  iconSize,
  iconClassName,
}: LotusDividerProps) {
  const isManuscript = variant === "manuscript";
  const containerClassName =
    className ??
    (isManuscript ? MANUSCRIPT_DIVIDER_CLASS : HEADING_DIVIDER_CLASS);
  const startClassName =
    startLineClassName ??
    lineClassName ??
    (isManuscript ? MANUSCRIPT_START_LINE_CLASS : HEADING_LINE_CLASS);
  const endClassName =
    endLineClassName ??
    lineClassName ??
    (isManuscript ? MANUSCRIPT_END_LINE_CLASS : HEADING_LINE_CLASS);
  const resolvedIconSize = iconSize ?? (isManuscript ? 22 : 28);

  return (
    <div aria-hidden="true" className={containerClassName}>
      <span className={startClassName} />
      {isManuscript ? <span className={MANUSCRIPT_DIAMOND_CLASS} /> : null}
      <LotusIcon size={resolvedIconSize} className={iconClassName} />
      {isManuscript ? <span className={MANUSCRIPT_DIAMOND_CLASS} /> : null}
      <span className={endClassName} />
    </div>
  );
}

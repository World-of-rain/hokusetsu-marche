import type { ReactNode } from "react";

type Props = {
  /** 以前の面番号・欧文の小見出し（表示はしない。呼び出し側の互換のため残す） */
  index?: string;
  kicker?: string;
  /** 和文の前置き（"毎日の必需品"）。見出しの前に小さく添える */
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  /** 右肩に置く操作（タブ・選択） */
  aside?: ReactNode;
  id?: string;
};

// セクションの見出し。太い罫線の下に、明朝の見出しと1行のリードだけを置く
// （面番号や欧文の小見出しは中身の情報にならないので出さず、画面を中身に使う）
export default function SectionHead({ eyebrow, title, lead, aside, id }: Props) {
  return (
    <header className="mb-4 border-t-2 rule-strong pt-3 md:mb-6" data-reveal>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id={id}
              className="phrase font-display text-[1.5rem] leading-[1.2] tracking-tight text-ink sm:text-[1.8rem] md:text-[2.1rem]"
            >
              {title}
            </h2>
            {eyebrow && <p className="text-[12px] font-bold text-persimmon">{eyebrow}</p>}
          </div>
          {lead && (
            <p className="phrase mt-1.5 text-[13px] leading-relaxed text-ink-soft">{lead}</p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}

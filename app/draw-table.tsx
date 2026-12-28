"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Deck, randomIndex, type Origin } from "./deck";
import Reveal from "./reveal";

type Pick = { number: number; origin: Origin };

const pageSize = 12;

export default function DrawTable({ count }: { count: number }) {
  const [remaining, setRemaining] = useState(() => Array.from({ length: count }, (_, i) => i + 1));
  const [taken, setTaken] = useState(new Set<number>());
  const [history, setHistory] = useState<number[]>([]);
  const [capacity, setCapacity] = useState(1);
  const strip = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const start = page * pageSize;
  const pages = Math.ceil(history.length / pageSize);
  const [pick, setPick] = useState<Pick | null>(null);
  const destination = useRef<HTMLSpanElement>(null);
  const records = useRef<HTMLDialogElement>(null);
  const complete = remaining.length === 0 && !pick;
  const full = history.length >= capacity;
  const overflow = history.length > capacity && capacity > 2;
  // Once the row fills up, reuse its rightmost slot without shifting earlier cards.
  const latest = full ? history.at(-1) : undefined;
  const fixed = history.slice(0, capacity - (overflow ? 2 : 1));

  useLayoutEffect(() => {
    const row = strip.current!;
    const observer = new ResizeObserver(() => {
      const gap = parseFloat(getComputedStyle(row).columnGap);
      const width = destination.current!.offsetWidth;
      const available = row.getBoundingClientRect().width;
      setCapacity(Math.max(1, Math.floor((available + gap) / (width + gap))));
    });
    observer.observe(row);
    observer.observe(destination.current!);
    return () => observer.disconnect();
  }, []);

  function draw(index: number, origin: Origin) {
    if (pick || !remaining.length || taken.has(index)) return;
    const position = randomIndex(remaining.length);
    setPick({ number: remaining[position], origin });
    setRemaining(remaining.filter((_, i) => i !== position));
    setTaken(new Set(taken).add(index));
  }

  function collect() {
    if (!pick) return;
    setHistory([...history, pick.number]);
    setPick(null);
    if (!remaining.length) records.current!.showModal();
  }

  return (
    <>
      <main className="table" inert={!!pick}>
        <header>
          <h1>
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="6" width="18" height="25" rx="2" transform="rotate(-15 13 18.5)" />
                <rect x="13" y="5" width="18" height="25" rx="2" transform="rotate(12 22 17.5)" fill="var(--table)" />
              </g>
              <path fill="currentColor" d="m23 12 3 6-5 5-3-6z" />
            </svg>
            翻牌抽奖
          </h1>
          <p className="prompt">{complete ? "抽取完毕" : "点击任意一张牌"}</p>
          <p className="count">已抽 <strong>{history.length}</strong><span>/</span>{count}</p>
        </header>

        {complete ? (
          <button className="finished" onClick={() => records.current!.showModal()}>
            查看全部号码
          </button>
        ) : (
          <Deck count={count} taken={taken} onPick={draw} />
        )}

        <footer>
          <h2>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 11a9 9 0 1 1 2.6 7M3 5v6h6M12 7v5l3 2" />
            </svg>
            抽取记录
          </h2>
          <div className="recent" ref={strip}>
            {history.length === 0 && <span className="empty">暂无记录</span>}
            {fixed.map((number) => (
              <span className="ticket" data-digits={String(number).length} key={number}>{number}</span>
            ))}
            {overflow && <span className="more" aria-label="部分记录已省略">…</span>}
            <span
              className={full ? "ticket" : "ticket target"}
              ref={destination}
              data-digits={latest?.toString().length}
              aria-hidden={!full}
            >
              {latest}
            </span>
          </div>
          <button className="all" disabled={!history.length} onClick={() => records.current!.showModal()}>
            查看全部
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m3 10 5-5 5 5" />
            </svg>
          </button>
          <small className="credit">By G11C1 Andy 王之众</small>
        </footer>
      </main>

      {pick && (
        <Reveal
          origin={pick.origin}
          number={pick.number}
          destination={destination}
          onCollect={collect}
        />
      )}

      <dialog
        ref={records}
        aria-labelledby="records-title"
        onClose={() => setPage(0)}
        onClick={(event) => {
          if (event.target === event.currentTarget) records.current!.close();
        }}
      >
        <div className="records">
          <div className="records-title">
            <h2 id="records-title">抽取记录</h2>
            <button aria-label="关闭" onClick={() => records.current!.close()}>×</button>
          </div>
          <ol>
            {history.slice().reverse().slice(start, start + pageSize).map((number, i) => (
              <li key={number}><span>第 {history.length - start - i} 次</span>{number}</li>
            ))}
          </ol>
          {pages > 1 && (
            <nav aria-label="记录翻页">
              <button disabled={!page} onClick={() => setPage(page - 1)}>上一页</button>
              <span aria-live="polite">{page + 1} / {pages}</span>
              <button disabled={page + 1 === pages} onClick={() => setPage(page + 1)}>下一页</button>
            </nav>
          )}
        </div>
      </dialog>
    </>
  );
}

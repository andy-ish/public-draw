import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { CardBack, Spade, type Origin } from "./deck";

type RevealProps = {
  origin: Origin;
  number: number;
  destination: RefObject<HTMLSpanElement | null>;
  onCollect: () => void;
};

function relativeTransform(from: Origin, card: DOMRect) {
  const dx = from.x - (card.left + card.width / 2);
  const dy = from.y - (card.top + card.height / 2);
  return `translate(${dx}px, ${dy}px) rotate(${from.angle}deg) scale(${from.width / card.width})`;
}

export default function Reveal({ origin, number, destination, onCollect }: RevealProps) {
  const stage = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const rotor = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"drawing" | "revealed" | "collecting">("drawing");

  useLayoutEffect(() => {
    const overlay = stage.current!;
    const moving = card.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    overlay.focus({ preventScroll: true });

    const travel = moving.animate(
      [
        { transform: relativeTransform(origin, moving.getBoundingClientRect()) },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1)" },
      ],
      { duration: reduce ? 0 : 620, easing: "cubic-bezier(.29,.44,.14,1)" },
    );
    const flip = rotor.current!.animate(
      [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }],
      {
        duration: reduce ? 0 : 500,
        delay: reduce ? 0 : 120,
        easing: "cubic-bezier(.45,0,.2,1)",
        fill: "backwards",
      },
    );
    const dim = overlay.animate([{ backgroundColor: "transparent" }, { backgroundColor: "var(--shade)" }], {
      duration: reduce ? 0 : 340,
    });
    travel.onfinish = () => setPhase("revealed");

    return () => {
      travel.cancel();
      flip.cancel();
      dim.cancel();
    };
  }, [origin]);

  function collect() {
    if (phase !== "revealed") return;
    setPhase("collecting");
    const target = destination.current!.getBoundingClientRect();
    const moving = card.current!;
    const end = relativeTransform({
      x: target.left + target.width / 2,
      y: target.top + target.height / 2,
      width: target.width,
      angle: 0,
    }, moving.getBoundingClientRect());
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360;
    stage.current!.animate([{ backgroundColor: "var(--shade)" }, { backgroundColor: "transparent" }],
      { duration, fill: "forwards" });
    const exit = moving.animate(
      [{ transform: "translate(0px, 0px) rotate(0deg) scale(1)" }, { transform: end }],
      { duration, easing: "cubic-bezier(.52,0,.3,1)", fill: "forwards" },
    );
    exit.onfinish = onCollect;
  }

  return (
    <button
      className={`reveal ${phase}`}
      ref={stage}
      onClick={collect}
      onKeyDown={(event) => {
        if (event.key === "Escape") collect();
      }}
    >
      <span className="flight" ref={card}>
        <span className="rotor" ref={rotor}>
          <CardBack />
          <span className="face" aria-hidden="true">
            <span className="corner">{number}<Spade /></span>
            <strong style={{ fontSize: `${Math.min(56, 136 / String(number).length)}cqw` }}>
              {number}
            </strong>
            <span className="corner">{number}<Spade /></span>
          </span>
        </span>
      </span>
      <span className="continue" aria-live="polite">
        {phase === "revealed" && (
          <><span className="sr-only">抽中 {number} 号，</span>点击任意位置继续</>
        )}
      </span>
    </button>
  );
}

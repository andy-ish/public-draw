"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import DrawTable from "./draw-table";

function Table() {
  const values = useSearchParams().getAll("n");
  const [n = "32"] = values;
  if (values.length > 1 || !/^\d+$/.test(n) || +n < 1 || +n > 1000) {
    return <p className="message">请将链接中的 n 设为 1 到 1000 之间的整数。</p>;
  }

  return <DrawTable key={n} count={Number(n)} />;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Table />
    </Suspense>
  );
}

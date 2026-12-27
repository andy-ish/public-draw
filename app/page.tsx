import { Suspense } from "react";
import DrawTable from "./draw-table";

async function Table({ searchParams }: PageProps<"/">) {
  const { n = "32" } = await searchParams;
  if (typeof n !== "string" || !/^\d+$/.test(n) || +n < 1 || +n > 1000) {
    return <p className="message">请将链接中的 n 设为 1 到 1000 之间的整数。</p>;
  }

  return <DrawTable key={n} count={Number(n)} />;
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={null}>
      <Table {...props} />
    </Suspense>
  );
}

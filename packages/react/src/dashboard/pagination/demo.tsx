"use client";

import * as React from "react";
import { Pagination } from "./index";

export default function PaginationDemo() {
  const [page, setPage] = React.useState(6);
  const [simple, setSimple] = React.useState(1);
  const [loaded, setLoaded] = React.useState(1);
  return (
    <div className="flex flex-col items-center gap-10 p-8">
      <Pagination page={page} totalPages={20} onPageChange={setPage} />
      <Pagination variant="simple" page={simple} totalPages={8} onPageChange={setSimple} />
      <Pagination variant="load-more" page={loaded} totalPages={4} onPageChange={setLoaded} />
    </div>
  );
}

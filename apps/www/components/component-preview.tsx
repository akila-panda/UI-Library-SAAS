'use client';

import dynamic from 'next/dynamic';

const demos = {
  'magnetic-button': dynamic(() => import('@repo/react/landing/magnetic-button/demo')),
};

export function ComponentPreview({ name }: { name: keyof typeof demos }) {
  const Demo = demos[name];
  return (
    <div className="not-prose my-6 flex min-h-64 items-center justify-center rounded-xl border bg-fd-card">
      <Demo />
    </div>
  );
}

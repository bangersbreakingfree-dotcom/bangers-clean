'use client';

import { useEffect, useState } from 'react';

// Match the checkout's UTC billing anchor and 35-minute minimum buffer.
function getUpcomingRelease(now: Date) {
  const year = now.getUTCFullYear();
  const minimumBuffer = 35 * 60 * 1000;

  for (const y of [year, year + 1]) {
    for (const month of [2, 5, 8, 11]) {
      const billing = Date.UTC(y, month, 15, 23, 59, 59);
      const close = new Date(billing - minimumBuffer);
      if (now < close) {
        return {
          close,
          release: new Date(Date.UTC(y, month + 1, 1)),
        };
      }
    }
  }

  throw new Error('Unable to calculate next release');
}

export default function ReleaseCountdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Render only once the current client time is known to avoid stale dates.
  if (!now) {
    return (
      <div className="max-w-3xl mx-auto mb-10 bg-black/40 backdrop-blur-md border border-white/10 rounded-[2rem] p-6">
        <p className="uppercase tracking-[0.3em] text-xs text-neutral-400 mb-3">
          Next BANGERS Release
        </p>
        <p className="text-neutral-400 text-lg">Loading release dates…</p>
      </div>
    );
  }

  const current = getUpcomingRelease(now);
  const timeLeft = Math.max(current.close.getTime() - now.getTime(), 0);
  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeLeft / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((timeLeft / (1000 * 60)) % 60);

  return (
    <div className="max-w-3xl mx-auto mb-10 bg-black/40 backdrop-blur-md border border-white/10 rounded-[2rem] p-6">
      <p className="uppercase tracking-[0.3em] text-xs text-neutral-400 mb-3">
        Next BANGERS Release
      </p>
      <p className="text-3xl md:text-5xl font-extralight mb-3">
        {current.release.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC',
        })}
      </p>
      <div>
        <p className="text-neutral-400 text-lg mb-4">
          Enrollment closes on{' '}
          {current.close.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC',
          })}{' '}
          in
        </p>
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-2xl font-light">{days}</p>
            <p className="text-xs uppercase tracking-widest text-neutral-500">Days</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-2xl font-light">{hours}</p>
            <p className="text-xs uppercase tracking-widest text-neutral-500">Hours</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-2xl font-light">{minutes}</p>
            <p className="text-xs uppercase tracking-widest text-neutral-500">Minutes</p>
          </div>
        </div>
      </div>
    </div>
  );
}

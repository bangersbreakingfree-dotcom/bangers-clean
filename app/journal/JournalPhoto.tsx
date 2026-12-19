'use client';

import { useEffect, useRef, useState } from 'react';

type Props = { src: string; alt: string; className?: string };

export function JournalPhoto({ src, alt, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const unlockScroll = useRef<(() => void) | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => () => unlockScroll.current?.(), []);

  function openPhoto() {
    const viewer = dialog.current;
    if (!viewer || viewer.open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousGutter = root.style.scrollbarGutter;
    root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    unlockScroll.current = () => {
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
    };
    viewer.showModal();
    closeButton.current?.focus({ preventScroll: true });
    setIsOpen(true);
  }

  function finishClosing() {
    unlockScroll.current?.();
    unlockScroll.current = null;
    setIsOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return <>
    <button
      ref={trigger}
      type="button"
      aria-label={`Enlarge photo: ${alt}`}
      aria-haspopup="dialog"
      onClick={openPhoto}
      className="relative block h-full w-full min-w-0 cursor-zoom-in rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <img src={src} alt={alt} loading="lazy" className={className} />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/65 p-2 text-white">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4">
          <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />
        </svg>
      </span>
    </button>
    <dialog
      ref={dialog}
      aria-label={`Enlarged photo: ${alt}`}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-0 text-white backdrop:bg-black/95"
      onClose={finishClosing}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <button
        ref={closeButton}
        type="button"
        aria-label="Close enlarged photo"
        onClick={() => dialog.current?.close()}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/80 text-2xl leading-none text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span aria-hidden="true">×</span>
      </button>
      {isOpen && <img
        src={src}
        alt={alt}
        className="absolute inset-0 m-auto h-auto max-h-[calc(100%_-_8rem)] w-auto max-w-[calc(100%_-_2rem)] object-contain md:max-w-[calc(100%_-_4rem)]"
      />}
    </dialog>
  </>;
}

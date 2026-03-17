"use client";

import { useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const url = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";
  const text = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap gap-3 mt-3">
      <button className="button button-primary" onClick={share}>
        Поделиться
      </button>
      <a
        className="button button-ghost"
        href={`https://t.me/share/url?url=${url}&text=${text}`}
        target="_blank"
        rel="noreferrer"
      >
        Telegram
      </a>
      <a
        className="button button-ghost"
        href={`https://vk.com/share.php?url=${url}`}
        target="_blank"
        rel="noreferrer"
      >
        VK
      </a>
      {copied ? <span className="text-xs text-leaf">Ссылка скопирована</span> : null}
    </div>
  );
}

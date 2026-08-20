import React, { useEffect } from 'react';
import { MessagesSquare } from 'lucide-react';

// Disqus forum shortname: carpark-rates
const DISQUS_EMBED_SRC = 'https://carpark-rates.disqus.com/embed.js';
const PAGE_IDENTIFIER = 'singapore-travel-concierge-landing';

export const TalkToUs: React.FC = () => {
  useEffect(() => {
    const w = window as any;

    w.disqus_config = function (this: any) {
      this.page.url = window.location.origin + window.location.pathname;
      this.page.identifier = PAGE_IDENTIFIER;
    };

    if (w.DISQUS) {
      // Already loaded (e.g. returning to this tab) — re-attach to the thread div
      w.DISQUS.reset({ reload: true, config: w.disqus_config });
    } else if (!document.querySelector(`script[src="${DISQUS_EMBED_SRC}"]`)) {
      const d = document;
      const s = d.createElement('script');
      s.src = DISQUS_EMBED_SRC;
      s.setAttribute('data-timestamp', String(+new Date()));
      (d.head || d.body).appendChild(s);
    }
  }, []);

  return (
    <section id="talk-to-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-rose-600 uppercase mb-2">
          <MessagesSquare className="w-4 h-4" />
          <span>Talk to Us</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Traveller Discussion Forum
        </h2>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Share your Singapore travel tips, ask fellow travellers questions, or leave feedback
          for Guide Dawn —{' '}
          <a href="#disqus_thread" className="font-bold text-rose-600 hover:text-rose-700">
            join the conversation
          </a>
          .
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div id="disqus_thread" />
        <noscript>
          Please enable JavaScript to view the{' '}
          <a href="https://disqus.com/?ref_noscript">comments powered by Disqus.</a>
        </noscript>
      </div>
    </section>
  );
};

import React from 'react';
import { Bell, BellOff, Check, Send } from 'lucide-react';
import type { PushSectionContent } from '../data/workshop';
import type { Announcement } from '../hooks/usePushNotifications';

interface PushNotificationPanelProps {
  sectionContent: PushSectionContent;
  isSubscribed: boolean;
  selectedTopics: string[];
  isLoading: boolean;
  statusMessage: string | null;
  announcements: Announcement[];
  onToggleTopic: (topic: string) => void;
  onSubscribe: () => Promise<boolean>;
  onUnsubscribe: () => Promise<void>;
  onSendTest: () => Promise<void>;
}

const TOPIC_OPTIONS = [
  'Pierścionki',
  'Naszyjniki',
  'Kamienie kolekcjonerskie',
];

export const PushNotificationPanel: React.FC<PushNotificationPanelProps> = ({
  sectionContent,
  isSubscribed,
  selectedTopics,
  isLoading,
  statusMessage,
  announcements,
  onToggleTopic,
  onSubscribe,
  onUnsubscribe,
  onSendTest,
}) => {
  return (
    <section
      aria-labelledby="push-heading"
      className="border-t border-white/10 bg-[#141416] py-16 md:py-18"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
              {sectionContent.kicker}
            </p>
            <h2
              id="push-heading"
              className="mt-2.5 text-3xl md:text-4xl font-medium text-[#FAF9F6] tracking-tight"
            >
              {sectionContent.headline}
            </h2>
            <p className="mt-3 mx-auto max-w-xl text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto lg:mx-0">
              {sectionContent.description}
            </p>

            <div className="mt-6">
              <p className="text-xs font-medium text-[#FAF9F6] mb-2.5">
                Wybierz interesujące kategorie powiadomień:
              </p>
              <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
                {TOPIC_OPTIONS.map((topic) => {
                  const active = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onToggleTopic(topic)}
                      className={`inline-flex h-10 items-center gap-1.5 border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                          : 'border-white/14 bg-[#18181B] text-[#D4CFC5] hover:border-[#C8A97E] hover:text-[#FAF9F6]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {!isSubscribed ? (
                <button
                  type="button"
                  onClick={onSubscribe}
                  disabled={isLoading}
                  className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-6 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {isLoading ? 'Aktywowanie...' : 'Włącz powiadomienia push'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onSendTest}
                    disabled={isLoading}
                    className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Wyślij powiadomienie testowe
                  </button>
                  <button
                    type="button"
                    onClick={onUnsubscribe}
                    disabled={isLoading}
                    className="inline-flex h-11 items-center gap-2 border border-white/16 bg-[#18181B] px-4 text-xs font-medium text-[#D4CFC5] transition-colors hover:border-[#C8A97E] hover:text-[#FAF9F6] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Wyłącz alerty
                  </button>
                </>
              )}
            </div>

            {statusMessage && (
              <p className="mt-4 mx-auto text-xs text-[#FAF9F6] bg-[#18181B] border border-white/14 px-3.5 py-2.5 max-w-lg lg:mx-0">
                {statusMessage}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#18181B] border border-white/10 p-6 md:p-7 text-center sm:text-left">
            <div className="flex flex-col items-center gap-1 border-b border-white/10 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-xl font-medium text-[#FAF9F6]">
                Ostatnie nowości w ofercie
              </h3>
              <span className="text-xs text-[#C8A97E] font-medium">
                {isSubscribed ? 'Alerty aktywne' : 'Alerty wyłączone'}
              </span>
            </div>
            <ul className="divide-y divide-white/10">
              {announcements.map((item) => (
                <li key={item.id} className="py-4 first:pt-4 last:pb-0">
                  <div className="flex items-center justify-center gap-2 text-xs text-[#A39D92] sm:justify-start">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.publishedAt}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#FAF9F6]">{item.title}</p>
                  <p className="mt-1 text-xs text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

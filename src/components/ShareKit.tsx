'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, MessageCircle, Share2 } from 'lucide-react';
import { listRateCards } from '@/api/rateCards';
import { trackFunnelEvent } from '@/lib/analytics';
import { markChannelShared } from '@/lib/onboardingShared';
import {
  parseRateCardStatuses,
  rateCardStepDisplay,
  shareKitDisplay,
  type RateCardStepDisplay,
} from '@/lib/onboardingRateCard';

/**
 * Owner-only share kit on the channel page, shown once the creator has a
 * published rate card — the moment the page is worth sharing.
 *
 * Three things in one card: the page link with a copy button, a
 * ready-to-paste bio line per platform (Instagram / TikTok / YouTube),
 * and a preview of the share card (the per-channel OG image) so the
 * creator sees exactly what a brand sees when the link is shared.
 *
 * Browser-only values (origin) are read through useSyncExternalStore so
 * the server render and hydration agree — the same pattern the onboarding
 * checklist and profile view use.
 */

type CopyTarget = 'link' | 'instagram' | 'tiktok' | 'youtube';

export default function ShareKit({ username }: { username: string }) {
  const { t } = useTranslation();
  const [rateCardState, setRateCardState] = useState<RateCardStepDisplay>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => '',
  );
  const profileUrl = `${origin}/${username}`;

  // Native share sheet (mobile) — same external-store pattern so the
  // button only appears after hydration on devices that support it.
  const canNativeShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== 'undefined' && 'share' in navigator,
    () => false,
  );
  const shareText = t('shareKit.shareText', { url: profileUrl });

  async function nativeShare() {
    try {
      await navigator.share({ title: document.title, text: shareText, url: profileUrl });
      markChannelShared(username);
      trackFunnelEvent('channel_shared', { method: 'native', source: 'share_kit' });
    } catch {
      // User closed the share sheet — nothing to do.
    }
  }

  // The kit only makes sense after publishing: a draft card has nothing
  // a brand can request yet. Promise chain, not a sync setState in the
  // effect — the pattern the codebase uses for the same lint rule.
  useEffect(() => {
    let cancelled = false;
    listRateCards()
      .then(({ data }) => {
        // A malformed payload is a failed check ('unknown' + retry),
        // not proof there is no published card to share.
        if (!cancelled) setRateCardState(rateCardStepDisplay(parseRateCardStatuses(data)));
      })
      .catch(() => {
        if (!cancelled) setRateCardState('unknown');
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  // QR code for the channel page, generated on the client: the URL only
  // exists once the origin is known after hydration, and the `qrcode`
  // encoder is pure JS with nothing to fetch. Promise chain, not a sync
  // setState in the effect — the pattern the codebase uses for the same
  // lint rule. A relative URL would scan as garbage, so skip generation
  // until the origin is set.
  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    QRCode.toDataURL(profileUrl, { width: 256, margin: 1 })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        // Keep the rest of the kit working; the link and bio lines still share.
      });
    return () => {
      cancelled = true;
    };
  }, [origin, profileUrl]);

  const kitState = shareKitDisplay(rateCardState);
  if (kitState === 'hidden') return null;
  if (kitState === 'unknown') {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900">{t('shareKit.unknownTitle')}</h2>
        <p className="mt-1 text-sm text-gray-600">{t('shareKit.unknownHint')}</p>
        <button
          type="button"
          onClick={() => {
            setRateCardState('loading');
            setLoadAttempt((attempt) => attempt + 1);
          }}
          className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          {t('shareKit.retry')}
        </button>
      </div>
    );
  }

  async function copyText(text: string, target: CopyTarget, eventSource: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const input = document.createElement('input');
      input.value = text;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(target);
    window.setTimeout(() => setCopied((current) => (current === target ? null : current)), 2000);
    markChannelShared(username);
    trackFunnelEvent('channel_shared', { method: 'copy_link', source: eventSource });
  }

  const bioLines: Array<{ key: 'instagram' | 'tiktok' | 'youtube'; label: string; text: string }> = [
    { key: 'instagram', label: t('shareKit.instagram'), text: t('shareKit.bioInstagram', { url: profileUrl }) },
    { key: 'tiktok', label: t('shareKit.tiktok'), text: t('shareKit.bioTiktok', { url: profileUrl }) },
    { key: 'youtube', label: t('shareKit.youtube'), text: t('shareKit.bioYoutube', { url: profileUrl }) },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
      <div className="flex items-center gap-2">
        <Share2 className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-gray-900">{t('shareKit.title')}</h2>
      </div>
      <p className="mt-1 text-sm text-gray-600">{t('shareKit.subtitle')}</p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2 bg-gray-50 rounded-lg px-3 py-3 border border-gray-200">
        <div className="flex items-center gap-2 min-w-0 sm:flex-1">
          <Link2 className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="text-sm text-gray-600 truncate">{profileUrl}</span>
        </div>
        <button
          type="button"
          onClick={() => copyText(profileUrl, 'link', 'share_kit')}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium transition-colors ${
            copied === 'link' ? 'bg-green-100 text-green-700' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
          }`}
        >
          {copied === 'link' ? <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Copy className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
          {copied === 'link' ? t('shareKit.linkCopied') : t('shareKit.copyLink')}
        </button>
      </div>

      <h3 className="mt-6 text-sm font-semibold text-gray-900">{t('shareKit.shareVia')}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => { markChannelShared(username); trackFunnelEvent('channel_shared', { method: 'whatsapp', source: 'share_kit' }); }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          {t('shareKit.whatsapp')}
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => { markChannelShared(username); trackFunnelEvent('channel_shared', { method: 'x', source: 'share_kit' }); }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gray-900 text-white hover:bg-gray-800 transition-colors"
        >
          {t('shareKit.xPost')}
        </a>
        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            {t('shareKit.nativeShare')}
          </button>
        )}
      </div>

      {qrDataUrl && (
        <>
          <h3 className="mt-6 text-sm font-semibold text-gray-900">{t('shareKit.qrTitle')}</h3>
          <p className="mt-1 text-xs text-gray-500 leading-relaxed">{t('shareKit.qrHint')}</p>
          <div className="mt-3 flex items-center gap-4">
            {/* next/image with `unoptimized`: the QR is a data URL, not a
                remote asset, so there is nothing to optimize or fetch. */}
            <Image
              unoptimized
              src={qrDataUrl}
              alt={t('shareKit.qrAlt', { username })}
              width={128}
              height={128}
              className="w-32 h-32 rounded-xl border border-gray-100 bg-white shrink-0"
            />
            <a
              href={qrDataUrl}
              download={`${username}-spotena-qr.png`}
              onClick={() => { markChannelShared(username); trackFunnelEvent('channel_shared', { method: 'qr_download', source: 'share_kit' }); }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"
            >
              <Download className="w-4 h-4" />
              {t('shareKit.qrDownload')}
            </a>
          </div>
        </>
      )}

      <h3 className="mt-6 text-sm font-semibold text-gray-900">{t('shareKit.bioLinesTitle')}</h3>
      <p className="mt-1 text-xs text-gray-500 leading-relaxed">{t('shareKit.bioLinesHint')}</p>
      <ul className="mt-3 space-y-2">
        {bioLines.map((line) => (
          <li
            key={line.key}
            className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5"
          >
            <span className="w-20 shrink-0 text-xs font-semibold text-gray-500">{line.label}</span>
            <span className="flex-1 min-w-0 text-sm text-gray-700 truncate">{line.text}</span>
            <button
              type="button"
              onClick={() => copyText(line.text, line.key, `share_kit_bio_${line.key}`)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                copied === line.key ? 'bg-green-100 text-green-700' : 'bg-white text-primary-700 hover:bg-primary-50 border border-gray-200'
              }`}
            >
              {copied === line.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === line.key ? t('shareKit.copied') : t('shareKit.copy')}
            </button>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-sm font-semibold text-gray-900">{t('shareKit.previewTitle')}</h3>
      <p className="mt-1 text-xs text-gray-500 leading-relaxed">{t('shareKit.previewHint')}</p>
      {/* The per-channel OG image: 1200x630, rendered at the image's natural
          aspect ratio so the preview matches what a chat app unfurls. */}
      <Image
        src={`/${username}/opengraph-image`}
        alt=""
        width={1200}
        height={630}
        className="mt-3 w-full rounded-xl border border-gray-100"
      />
    </div>
  );
}

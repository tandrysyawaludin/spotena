'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Archive, ArchiveRestore, Check, Copy, Link2, Package, Plus, Save, Send, Sparkles, Trash2 } from 'lucide-react';
import {
  archiveRateCard,
  deleteRateCard,
  duplicateRateCard,
  updateRateCard,
} from '@/api/rateCards';
import type { RateCard, RateCardContent, RateCardService } from '@/types';
import { parseRateCardContent } from '@/lib/rateCardContent';
import { rateCardTemplateContent } from '@/lib/rateCardTemplate';
import { formatMoney } from '@/lib/formatMoney';
import { trackFunnelEvent } from '@/lib/analytics';
import { channelSharePath, channelShareUrl } from '@/lib/publishShare';
import { markChannelShared } from '@/lib/onboardingShared';
import { publishReadiness, updateLeavesCardPublished } from '@/lib/publishReadiness';
import { rateCardEditorDirty, type RateCardEditorSnapshot } from '@/lib/rateCardDirty';
import { canRestoreRateCard } from '@/lib/rateCardRestore';
import { rateCardActionConfirmKey, type RateCardSideAction } from '@/lib/rateCardActions';
import { useAuth } from '@/components/auth-provider';

const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'X / Twitter', 'Facebook', 'LinkedIn', 'Other'];
const CURRENCIES = ['IDR', 'USD', 'SGD', 'MYR'];

type Props = {
  card: RateCard;
  onChange: () => void;
};

const emptyService = (): RateCardService => ({
  name: '',
  platform: 'Instagram',
  description: '',
  deliverables: '',
  quantity: 1,
  price: 0,
  estimated_days: 7,
});

export default function RateCardEditor({ card, onChange }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [title, setTitle] = useState(card.title ?? '');
  const [currency, setCurrency] = useState(card.currency ?? 'IDR');
  const [content, setContent] = useState<RateCardContent>(() => parseRateCardContent(card.content));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);
  // Set only by a successful publish in this session: the share prompt
  // belongs to that moment, not to every later visit to a published card.
  const [justPublished, setJustPublished] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const isArchived = card.status === 'archived';
  // Last saved snapshot, so unsaved edits are visible instead of silently
  // lost on navigation. Advanced on every successful save/publish below.
  const [savedSnapshot, setSavedSnapshot] = useState<RateCardEditorSnapshot>(() => ({
    title: card.title ?? '',
    currency: card.currency ?? 'IDR',
    content: parseRateCardContent(card.content),
  }));
  const dirty = !isArchived && rateCardEditorDirty(savedSnapshot, { title, currency, content });

  // Warn before the tab closes with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const patchContent = (patch: Partial<RateCardContent>) => setContent((c) => ({ ...c, ...patch }));

  const patchService = (index: number, patch: Partial<RateCardService>) => {
    setContent((c) => ({
      ...c,
      services: c.services.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const addService = () => patchContent({ services: [...content.services, emptyService()] });

  // One-click template for a blank card: fills the 3 example packages and
  // fills intro/terms/notes only where the creator has not typed anything,
  // so nothing they already wrote is overwritten.
  const loadTemplate = () => {
    const template = rateCardTemplateContent();
    setContent((c) => ({
      ...c,
      introduction: c.introduction ? c.introduction : template.introduction,
      services: template.services,
      terms: c.terms ?? template.terms,
      additional_notes: c.additional_notes ? c.additional_notes : template.additional_notes,
    }));
  };

  const removeService = (index: number) => {
    patchContent({ services: content.services.filter((_, i) => i !== index) });
  };

  // Returns whether the update succeeded, so callers can react (e.g. the
  // publish funnel event must only fire on a real publish).
  const run = async (fn: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true);
    setMessage('');
    setMessageIsError(false);
    setJustPublished(false);
    try {
      await fn();
      setSavedSnapshot({ title, currency, content });
      setMessage(t('rateCards.saved'));
      onChange();
      return true;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setMessage(msg || t('common.error'));
      setMessageIsError(true);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = () => run(() => updateRateCard(card.id, { title, currency, content }));
  // Archiving is not a dead end: an archived card comes back as a draft
  // the creator can edit and re-publish (the publish gate runs again).
  const restore = () => run(() => updateRateCard(card.id, { status: 'draft' }));
  // Side actions ask first where they are destructive (or would copy a
  // stale saved version), and surface failures instead of dropping them.
  const runSideAction = async (action: RateCardSideAction, fn: () => Promise<unknown>) => {
    const confirmKey = rateCardActionConfirmKey(action, dirty);
    if (confirmKey && !window.confirm(t(confirmKey))) return;
    setBusy(true);
    setMessage('');
    setMessageIsError(false);
    try {
      await fn();
      onChange();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setMessage(msg || t('common.error'));
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  };
  const publish = async () => {
    const ok = await run(() =>
      updateRateCard(card.id, { title, currency, content, status: 'published' }),
    );
    if (ok) {
      trackFunnelEvent('rate_card_published', { currency });
      // Publishing is not a save: say the card is live and prompt the
      // share, instead of the generic saved message.
      setMessage('');
      setJustPublished(true);
    }
  };

  // justPublished only becomes true after a browser interaction, so
  // window is available whenever the prompt renders.
  const sharePath = channelSharePath(user?.username);
  const shareUrl = justPublished
    ? channelShareUrl(window.location.origin, user?.username)
    : null;

  const copyPageLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
    markChannelShared(user?.username);
    trackFunnelEvent('channel_shared', { method: 'copy_link', source: 'publish_success' });
  };

  // Mirror of the server publish gate, so a draft says what is still
  // missing instead of failing with a generic error after the click.
  const readiness = publishReadiness(content.services);
  // A published card must stay publishable: Save is blocked (and the
  // missing pieces listed) instead of letting brands see a broken card.
  // Archiving stays available as the way out.
  const publishedNeedsFix =
    updateLeavesCardPublished(card.status, undefined) && !readiness.ready;

  const statusClass =
    card.status === 'published'
      ? 'bg-green-100 text-green-800'
      : card.status === 'archived'
        ? 'bg-gray-100 text-gray-600'
        : 'bg-amber-100 text-amber-800';

  return (
    <article className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-primary-50/60 to-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">{t('rateCards.cardTitle')}</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isArchived}
              className="w-full text-lg font-semibold text-gray-900 border-0 border-b border-transparent focus:border-primary-300 focus:ring-0 bg-transparent px-0 disabled:opacity-70"
            />
          </div>
          <span className="flex items-center gap-2">
            {dirty && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                {t('rateCards.unsavedChanges')}
              </span>
            )}
            <span className={`text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${statusClass}`}>
              {t(`rateCards.status.${card.status ?? 'draft'}`)}
            </span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
          <label className="flex items-center gap-2">
            <span>{t('rateCards.currency')}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              disabled={isArchived}
              className="rounded-lg border border-gray-200 px-2 py-1 text-sm"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <span>{t('rateCards.sharedTimes', { count: card.share_count ?? 0, currency })}</span>
        </div>
      </div>

      <div className="p-5 space-y-6">
        <section>
          <h3 className="text-sm font-semibold text-gray-900">{t('rateCards.introduction')}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{t('rateCards.introductionHint')}</p>
          <textarea
            value={content.introduction ?? ''}
            onChange={(e) => patchContent({ introduction: e.target.value })}
            disabled={isArchived}
            rows={3}
            className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 resize-y disabled:bg-gray-50"
            placeholder={t('rateCards.introductionPlaceholder')}
          />
        </section>

        <section>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-primary-600" />
                {t('rateCards.packages')}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">{t('rateCards.packagesHint')}</p>
            </div>
            {!isArchived && (
              <button
                type="button"
                onClick={addService}
                className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                <Plus className="w-4 h-4" />
                {t('rateCards.addPackage')}
              </button>
            )}
          </div>

          <div className="mt-4 space-y-4">
            {content.services.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-500">{t('rateCards.noPackages')}</p>
                {!isArchived && (
                  <button
                    type="button"
                    onClick={loadTemplate}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 text-sm font-semibold text-primary-700 hover:bg-primary-100"
                  >
                    <Sparkles className="w-4 h-4" />
                    {t('rateCards.loadTemplate')}
                  </button>
                )}
              </div>
            )}
            {content.services.map((service, index) => (
              <div key={index} className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-[180px] space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.packageName')}</label>
                        <input
                          value={service.name}
                          onChange={(e) => patchService(index, { name: e.target.value })}
                          disabled={isArchived}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          placeholder="Instagram Reel"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.platform')}</label>
                        <select
                          value={service.platform ?? 'Instagram'}
                          onChange={(e) => patchService(index, { platform: e.target.value })}
                          disabled={isArchived}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        >
                          {PLATFORMS.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.description')}</label>
                      <input
                        value={service.description ?? ''}
                        onChange={(e) => patchService(index, { description: e.target.value })}
                        disabled={isArchived}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.deliverables')}</label>
                      <input
                        value={service.deliverables ?? ''}
                        onChange={(e) => patchService(index, { deliverables: e.target.value })}
                        disabled={isArchived}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.quantity')}</label>
                        <input
                          type="number"
                          min={1}
                          value={service.quantity ?? 1}
                          onChange={(e) => patchService(index, { quantity: Number(e.target.value) })}
                          disabled={isArchived}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.turnaround')}</label>
                        <input
                          type="number"
                          min={1}
                          value={service.estimated_days ?? 7}
                          onChange={(e) => patchService(index, { estimated_days: Number(e.target.value) })}
                          disabled={isArchived}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{t('rateCards.price')}</label>
                        <input
                          type="number"
                          min={0}
                          value={service.price ?? 0}
                          onChange={(e) => patchService(index, { price: Number(e.target.value) })}
                          disabled={isArchived}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-500">{t('rateCards.previewPrice')}</p>
                    <p className="text-xl font-bold text-primary-700">{formatMoney(service.price ?? 0, currency)}</p>
                    {!isArchived && content.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeService(index)}
                        className="mt-2 inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t('rateCards.removePackage')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-gray-900">{t('rateCards.notes')}</h3>
          <textarea
            value={content.additional_notes ?? ''}
            onChange={(e) => patchContent({ additional_notes: e.target.value })}
            disabled={isArchived}
            rows={2}
            className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 resize-y disabled:bg-gray-50"
          />
        </section>

        {canRestoreRateCard(card.status) && (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold text-gray-900">{t('rateCards.archivedTitle')}</p>
            <p className="mt-1 text-sm text-gray-600">{t('rateCards.archivedHint')}</p>
          </div>
        )}

        {message && (
          <p className={`text-sm ${messageIsError ? 'text-red-600' : 'text-green-700'}`}>{message}</p>
        )}

        {(card.status === 'draft' || publishedNeedsFix) && (
          <div
            className={`rounded-xl border p-4 ${
              readiness.ready ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'
            }`}
          >
            <p className={`text-sm font-semibold ${readiness.ready ? 'text-green-900' : 'text-amber-900'}`}>
              {readiness.ready
                ? t('rateCards.publishReadyTitle')
                : publishedNeedsFix
                  ? t('rateCards.publishedNeedsFixTitle')
                  : t('rateCards.publishNotReadyTitle')}
            </p>
            {readiness.ready ? (
              <p className="mt-1 text-sm text-green-800">{t('rateCards.publishReadyHint')}</p>
            ) : (
              <>
              {publishedNeedsFix && (
                <p className="mt-1 text-sm text-amber-800">{t('rateCards.publishedNeedsFixHint')}</p>
              )}
              <ul className="mt-1 list-disc pl-5 text-sm text-amber-800">
                {readiness.packageCount === 0 && <li>{t('rateCards.publishNeedsPackage')}</li>}
                {readiness.missingNameCount > 0 && (
                  <li>{t('rateCards.publishNeedsName', { count: readiness.missingNameCount })}</li>
                )}
                {readiness.missingPriceCount > 0 && (
                  <li>{t('rateCards.publishNeedsPrice', { count: readiness.missingPriceCount })}</li>
                )}
              </ul>
              </>
            )}
          </div>
        )}

        {justPublished && shareUrl && sharePath && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-900">{t('rateCards.publishedTitle')}</p>
            <p className="mt-1 text-sm text-green-800">{t('rateCards.publishedHint')}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-green-700">
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{shareUrl}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyPageLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
              >
                {linkCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {linkCopied ? t('rateCards.pageLinkCopied') : t('rateCards.copyPageLink')}
              </button>
              <Link
                href={sharePath}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-300 text-sm font-semibold text-green-800 hover:bg-green-100"
              >
                {t('rateCards.viewYourPage')}
              </Link>
            </div>
          </div>
        )}

        {isArchived ? (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={restore}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              <ArchiveRestore className="w-4 h-4" />
              {t('rateCards.restore')}
            </button>
            <button
              type="button"
              onClick={() => runSideAction('duplicate', () => duplicateRateCard(card.id))}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700"
            >
              <Copy className="w-4 h-4" />
              {t('rateCards.duplicate')}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={save}
              disabled={busy || !dirty || publishedNeedsFix}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {t('rateCards.save')}
            </button>
            {card.status === 'draft' && (
              <button
                type="button"
                onClick={publish}
                disabled={busy || !readiness.ready}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {t('rateCards.publish')}
              </button>
            )}
            <button
              type="button"
              onClick={() => runSideAction('duplicate', () => duplicateRateCard(card.id))}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700"
            >
              <Copy className="w-4 h-4" />
              {t('rateCards.duplicate')}
            </button>
            {card.status === 'published' && (
              <button
                type="button"
                onClick={() => runSideAction('archive', () => archiveRateCard(card.id))}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700"
              >
                <Archive className="w-4 h-4" />
                {t('rateCards.archive')}
              </button>
            )}
            {card.status === 'draft' && (
              <button
                type="button"
                onClick={() => runSideAction('delete', () => deleteRateCard(card.id))}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                {t('rateCards.delete')}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

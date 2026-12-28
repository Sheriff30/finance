import { Conditional } from '@components/utils';

import type { Pot } from '@app-types';

import { useMoneyQuery } from '@hooks/queries';

import { THEMES } from '@constants';
import { balanceOf, dollars, percentOf, themeColor } from '@utils';
import {
  actionButton,
  DeletePanel,
  MoneyGate,
  MoreMenu,
  PageTitle,
  PotMoneyPanel,
  PotPanel,
  useFinanceText,
  usePanel,
  useSendChange,
} from '@views/finance';

/** Money set aside, each pot with its own goal. */
export default function PotsPage() {
  const { t, currentLanguage: language } = useFinanceText();
  const { data } = useMoneyQuery();
  const { send } = useSendChange();
  const form = usePanel<Pot | 'new'>();
  const removal = usePanel<Pot>();
  const moving = usePanel<{ pot: Pot; isTaking: boolean }>();
  const pots = data?.pots ?? [];

  const moneyPanel = () => {
    if (!moving.about || !data) return null;
    return <PotMoneyPanel {...moving.about} balance={balanceOf(data)} open={moving.isOpen} onOpenChange={moving.setIsOpen} />;
  };

  const handleConfirm = () => {
    if (removal.about) send({ type: 'deletePot', id: removal.about.id });
  };

  return (
    <>
      <PageTitle title={t('page.pots')}>
        <button type="button" disabled={!data || pots.length === THEMES.length} onClick={() => form.open('new')} className={actionButton()}>
          + {t('pot.add')}
        </button>
      </PageTitle>
      <div className="mt-8">
        <MoneyGate>
          {() => (
            <Conditional>
              <Conditional.If condition={pots.length === 0}>
                <p className="type-4 text-ink-soft rounded-card bg-white p-8">{t('pot.none')}</p>
              </Conditional.If>
              <Conditional.Else>
                <ul className="desktop:grid-cols-2 grid gap-6">
                  {pots.map((pot) => {
                    const { id, name, total, target, theme } = pot;
                    return (
                      <li key={id} className="rounded-card tablet:px-6 min-w-0 bg-white px-5 py-6">
                        <div className="flex h-6 items-center justify-between gap-4">
                          <h2 className="type-2 text-ink flex min-w-0 items-center gap-4">
                            <span aria-hidden className="size-4 shrink-0 rounded-full" style={{ background: themeColor(theme) }} />
                            <bdi className="truncate">{name}</bdi>
                          </h2>
                          <MoreMenu
                            label={t('pot.menu', { name })}
                            edit={t('pot.edit')}
                            remove={t('pot.delete')}
                            onEdit={() => form.open(pot)}
                            onRemove={() => removal.open(pot)}
                          />
                        </div>
                        <p className="mt-10.75 flex items-center justify-between gap-4">
                          <span className="type-4 text-ink-soft">{t('pot.total')}</span>
                          <span className="type-1 text-ink">{dollars(total, language)}</span>
                        </p>
                        <div aria-hidden className="bg-beige mt-4 h-2 rounded-sm">
                          <div
                            className="fill-bar h-full rounded-sm"
                            style={{ width: `${Math.min(total / target, 1) * 100}%`, background: themeColor(theme) }}
                          />
                        </div>
                        <p className="mt-3.25 flex justify-between gap-4">
                          <span className="type-5-bold text-ink-soft">{percentOf(total, target)}</span>
                          <span className="type-5 text-ink-soft">
                            {t('pot.target', { amount: dollars(target, language, { isWhole: true }) })}
                          </span>
                        </p>
                        <div className="mt-10.5 grid grid-cols-2 gap-4">
                          <button
                            type="button"
                            aria-label={t('pot.putTo', { name })}
                            onClick={() => moving.open({ pot, isTaking: false })}
                            className={actionButton({ look: 'beige' })}
                          >
                            + {t('pot.put')}
                          </button>
                          <button
                            type="button"
                            aria-label={t('pot.takeFrom', { name })}
                            disabled={total === 0}
                            onClick={() => moving.open({ pot, isTaking: true })}
                            className={actionButton({ look: 'beige' })}
                          >
                            {t('pot.take')}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Conditional.Else>
            </Conditional>
          )}
        </MoneyGate>
      </div>

      <PotPanel
        pots={pots}
        pot={form.about === 'new' ? undefined : (form.about ?? undefined)}
        open={form.isOpen}
        onOpenChange={form.setIsOpen}
      />
      <DeletePanel
        what="pot"
        name={removal.about?.name ?? ''}
        open={removal.isOpen}
        onOpenChange={removal.setIsOpen}
        onConfirm={handleConfirm}
      />
      {moneyPanel()}
    </>
  );
}

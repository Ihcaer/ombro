import { computed, inject, isSignal, Service, Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoRootScopeService } from '../transloco-root-scope/transloco-root-scope.service';

type DateTranslations = { today: string; yesterday: string };
type RelativeDayType = keyof DateTranslations | 'other';

@Service()
export class DateFormatterService {
  private transloco = inject(TranslocoService);
  private translocoRootScope = inject(TranslocoRootScopeService);

  private dateTranslations =
    this.translocoRootScope.translateObject<DateTranslations>('common.date');

  formatRelativeDateTime(dateInput: Date | Signal<Date>): Signal<string> {
    return computed(() => {
      const date = isSignal(dateInput) ? dateInput() : dateInput;
      const lang = this.transloco.activeLang();

      const timeString = new Intl.DateTimeFormat(lang, { timeStyle: 'short' }).format(date);
      let dateString: string;

      const dayTime = this.resolveRelativeDayTime(date);

      if (dayTime === 'other') {
        dateString = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(date);
      } else {
        const translations = this.dateTranslations();
        dateString = translations[dayTime];
      }

      return `${dateString}, ${timeString}`;
    });
  }

  private resolveRelativeDayTime(targetDate: Date): RelativeDayType {
    const now = new Date();

    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetMidnight = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth(),
      targetDate.getDate(),
    );

    const diffTime = targetMidnight.getTime() - todayMidnight.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    switch (diffDays) {
      case 0:
        return 'today';
      case -1:
        return 'yesterday';
      default:
        return 'other';
    }
  }
}

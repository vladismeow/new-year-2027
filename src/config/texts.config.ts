import { recipient } from './gift.config';

/**
 * Required texts (owner-approved, do not change without agreement):
 * welcome.title, welcome.casesAvailable, welcome.openingCost,
 * reward.dropChance, reward.connections.
 */
export const texts = {
  meta: {
    title: 'New Year Case 2027',
  },
  preloader: {
    label: 'Готовим подарок…',
  },
  welcome: {
    greeting: 'С Новым годом,',
    nickname: recipient.nickname,
    title: 'NEW YEAR CASE 2027',
    casesAvailable: 'Доступно кейсов: 1',
    openingCost: 'Стоимость открытия: год нашей дружбы',
    /** Part of `openingCost` rendered in gold. */
    openingCostHighlight: 'год нашей дружбы',
    caseEmblem: '2027',
    openButton: 'Открыть кейс',
    soundHint: 'Включи звук на телефоне',
  },
  roulette: {
    caption: 'Открываем кейс',
  },
  reward: {
    floatLabel: 'Float',
    patternLabel: 'Pattern',
    dropChance: 'Шанс выпадения: 0.0001%',
    connections: 'Хорошо, что у тебя есть связи.',
    /** Personal message, one string per paragraph. */
    congrats: [
      'Помнишь, ты сказал, что это мой аккаунт и поэтому калаш мой?',
      'Так вот, брат, аккаунт действительно мой. А калаш — твой.',
      'С Новым годом, родной! ❤️',
    ],
    claimButton: 'Забрать подарок',
  },
  delivery: {
    stages: [
      'Упаковываем подарок...',
      'Завязываем ленточку...',
      'Передаём Деду Морозу...',
      'Подарок почти у тебя...',
    ],
    /** Neutral on purpose: the trade is sent manually by the owner, the site never claims it was sent. */
    done: 'Остался последний шаг',
    doneHint: 'Загляни в раздел обменов Steam',
    steamButton: 'Перейти в Steam',
  },
  sound: {
    on: 'Выключить звук',
    off: 'Включить звук',
  },
};

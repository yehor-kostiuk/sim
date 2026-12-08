import { EventOptionDto } from '@sim/shared';

export interface EventOptionTemplate extends EventOptionDto {
  financialImpact: number;
  reputationImpact: number;
  productImpact: number;
  satisfactionImpact: number;
}

export interface EventTemplate {
  id: string;
  title: string;
  description: string;
  options: EventOptionTemplate[];
}

export const EVENT_CATALOG: EventTemplate[] = [
  {
    id: 'evt-server-outage',
    title: 'Збій серверної інфраструктури',
    description:
      'Основний сервер не витримав навантаження. Користувачі скаржаться на повільну роботу сервісу.',
    options: [
      {
        id: 'migrate-cloud',
        label: 'Екстрено мігрувати на хмарний кластер',
        cost: 1200,
        description: 'Вартість: $1200 | Репутація: +5 | Якість: +3',
        financialImpact: 0,
        reputationImpact: 5,
        productImpact: 3,
        satisfactionImpact: 0,
      },
      {
        id: 'night-fix',
        label: 'Полагодити власними силами вночі',
        cost: 0,
        description: 'Безкоштовно | Репутація: -3 | Задоволеність: -15%',
        financialImpact: 0,
        reputationImpact: -3,
        productImpact: 0,
        satisfactionImpact: -15,
      },
      {
        id: 'ignore-outage',
        label: 'Відкласти ремонт до наступного тижня',
        cost: 0,
        description: 'Безкоштовно | Репутація: -10 | Якість: -5',
        financialImpact: 0,
        reputationImpact: -10,
        productImpact: -5,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-tech-blogger',
    title: 'Пропозиція від популярного техноблогера',
    description:
      'Відомий оглядач стартапів пропонує випустити детальний відеоогляд вашого продукту.',
    options: [
      {
        id: 'paid-review',
        label: 'Оплатити спонсорський випуск',
        cost: 1000,
        description: 'Вартість: $1000 | Репутація: +12',
        financialImpact: 0,
        reputationImpact: 12,
        productImpact: 0,
        satisfactionImpact: 0,
      },
      {
        id: 'free-access',
        label: 'Надати безкоштовний доступ до PRO-версії',
        cost: 0,
        description: 'Безкоштовно | Репутація: +4',
        financialImpact: 0,
        reputationImpact: 4,
        productImpact: 0,
        satisfactionImpact: 0,
      },
      {
        id: 'decline-blogger',
        label: 'Відмовитися від співпраці',
        cost: 0,
        description: 'Безкоштовно | Без змін показників',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 0,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-competitor-poaching',
    title: 'Конкуренти переманюють команду',
    description:
      'Великий гравець ринку розіслав вашим спеціалістам пропозиції про перехід.',
    options: [
      {
        id: 'team-retreat',
        label: 'Організувати командний ретрит і тимбілдинг',
        cost: 900,
        description: 'Вартість: $900 | Задоволеність: +20%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 0,
        satisfactionImpact: 20,
      },
      {
        id: 'vision-meeting',
        label: 'Провести відкриту зустріч щодо планів розвитку',
        cost: 0,
        description: 'Безкоштовно | Репутація: +2 | Задоволеність: +5%',
        financialImpact: 0,
        reputationImpact: 2,
        productImpact: 0,
        satisfactionImpact: 5,
      },
      {
        id: 'strict-ban',
        label: 'Заборонити обговорення конкурентів у офісі',
        cost: 0,
        description: 'Безкоштовно | Задоволеність: -15%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 0,
        satisfactionImpact: -15,
      },
    ],
  },
  {
    id: 'evt-security-bug',
    title: 'Виявлено вразливість безпеки',
    description:
      'Незалежний дослідник повідомив про потенційну діру в системі авторизації.',
    options: [
      {
        id: 'security-audit',
        label: 'Замовити повний зовнішній аудит безпеки',
        cost: 1500,
        description: 'Вартість: $1500 | Репутація: +8 | Якість: +10',
        financialImpact: 0,
        reputationImpact: 8,
        productImpact: 10,
        satisfactionImpact: 0,
      },
      {
        id: 'quick-hotfix',
        label: 'Випустити терміновий хотфікс силами команди',
        cost: 0,
        description: 'Безкоштовно | Репутація: -2 | Якість: +2 | Задоволеність: -10%',
        financialImpact: 0,
        reputationImpact: -2,
        productImpact: 2,
        satisfactionImpact: -10,
      },
    ],
  },
  {
    id: 'evt-startup-pitch',
    title: 'Запрошення на стартап-конференцію',
    description:
      'Організатори галузевого форуму пропонують представити ваш проєкт перед інвесторами.',
    options: [
      {
        id: 'premium-booth',
        label: 'Орендувати стенд і підготувати демо-зону',
        cost: 800,
        description: 'Вартість: $800 | Дохід: +$2000 | Репутація: +8',
        financialImpact: 2000,
        reputationImpact: 8,
        productImpact: 0,
        satisfactionImpact: 0,
      },
      {
        id: 'standard-pitch',
        label: 'Виступити зі стандартною презентацією',
        cost: 0,
        description: 'Безкоштовно | Дохід: +$500 | Репутація: +3',
        financialImpact: 500,
        reputationImpact: 3,
        productImpact: 0,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-team-burnout',
    title: 'Втома команди після релізу',
    description:
      'Останній спринт був надто напруженим, продуктивність і настрій у команді знижуються.',
    options: [
      {
        id: 'wellness-package',
        label: 'Оплатити додаткові вихідні та обіди в офіс',
        cost: 600,
        description: 'Вартість: $600 | Задоволеність: +18%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 0,
        satisfactionImpact: 18,
      },
      {
        id: 'slow-pace',
        label: 'Зменшити кількість задач на поточний тиждень',
        cost: 0,
        description: 'Безкоштовно | Якість: -3 | Задоволеність: +8%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: -3,
        satisfactionImpact: 8,
      },
      {
        id: 'push-harder',
        label: 'Вимагати дотримання жорстких дедлайнів',
        cost: 0,
        description: 'Безкоштовно | Якість: +3 | Задоволеність: -18%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 3,
        satisfactionImpact: -18,
      },
    ],
  },
  {
    id: 'evt-enterprise-client',
    title: 'Запит від корпоративного клієнта',
    description:
      'Велика компанія готова укласти контракт, якщо ви додасте спеціальну інтеграцію.',
    options: [
      {
        id: 'build-custom',
        label: 'Розробити кастомний модуль під клієнта',
        cost: 1100,
        description: 'Вартість: $1100 | Дохід: +$2600 | Репутація: +6 | Якість: +4 | Задоволеність: -5%',
        financialImpact: 2600,
        reputationImpact: 6,
        productImpact: 4,
        satisfactionImpact: -5,
      },
      {
        id: 'offer-standard',
        label: 'Запропонувати базовий тариф без змін',
        cost: 0,
        description: 'Безкоштовно | Дохід: +$700 | Репутація: +2',
        financialImpact: 700,
        reputationImpact: 2,
        productImpact: 0,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-landing-conversion',
    title: 'Падіння конверсії на сайті',
    description:
      'Аналітика показує, що нові відвідувачі рідше завершують реєстрацію.',
    options: [
      {
        id: 'ux-redesign',
        label: 'Замовити професійний UX-редизайн лендінгу',
        cost: 700,
        description: 'Вартість: $700 | Репутація: +4 | Якість: +6',
        financialImpact: 0,
        reputationImpact: 4,
        productImpact: 6,
        satisfactionImpact: 0,
      },
      {
        id: 'ab-copy',
        label: 'Оновити тексти на сторінці самостійно',
        cost: 0,
        description: 'Безкоштовно | Репутація: +2 | Якість: +1',
        financialImpact: 0,
        reputationImpact: 2,
        productImpact: 1,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-legal-audit',
    title: 'Юридична та податкова перевірка',
    description:
      'Необхідно привести договори та фінансову звітність у відповідність до нових правил.',
    options: [
      {
        id: 'hire-lawyers',
        label: 'Залучити зовнішніх юристів та аудиторів',
        cost: 900,
        description: 'Вартість: $900 | Репутація: +3',
        financialImpact: 0,
        reputationImpact: 3,
        productImpact: 0,
        satisfactionImpact: 0,
      },
      {
        id: 'self-filing',
        label: 'Заповнити документи самостійно (ризик штрафу)',
        cost: 0,
        description: 'Безкоштовно | Баланс: -$400 | Репутація: -2 | Задоволеність: -5%',
        financialImpact: -400,
        reputationImpact: -2,
        productImpact: 0,
        satisfactionImpact: -5,
      },
    ],
  },
  {
    id: 'evt-viral-post',
    title: 'Вірусне обговорення у соцмережах',
    description:
      'Користувачі активно діляться відгуками про ваш стартап у професійній спільноті.',
    options: [
      {
        id: 'boost-ads',
        label: 'Підсилити хвилю таргетованою рекламою',
        cost: 800,
        description: 'Вартість: $800 | Дохід: +$1800 | Репутація: +10',
        financialImpact: 1800,
        reputationImpact: 10,
        productImpact: 0,
        satisfactionImpact: 0,
      },
      {
        id: 'reply-comments',
        label: 'Особисто відповідати на всі коментарі',
        cost: 0,
        description: 'Безкоштовно | Дохід: +$400 | Репутація: +5',
        financialImpact: 400,
        reputationImpact: 5,
        productImpact: 0,
        satisfactionImpact: 0,
      },
    ],
  },
  {
    id: 'evt-tech-debt',
    title: 'Накопичення технічного боргу',
    description:
      'Застарілі бібліотеки сповільнюють додавання нових функцій у продукт.',
    options: [
      {
        id: 'paid-tooling',
        label: 'Придбати інструменти моніторингу та провести рефакторинг',
        cost: 750,
        description: 'Вартість: $750 | Якість: +9 | Задоволеність: +5%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: 9,
        satisfactionImpact: 5,
      },
      {
        id: 'postpone-debt',
        label: 'Відкласти рефакторинг заради нових фіч',
        cost: 0,
        description: 'Безкоштовно | Якість: -4 | Задоволеність: -5%',
        financialImpact: 0,
        reputationImpact: 0,
        productImpact: -4,
        satisfactionImpact: -5,
      },
    ],
  },
  {
    id: 'evt-partnership',
    title: 'Пропозиція стратегічного партнерства',
    description:
      'Суміжний сервіс пропонує об’єднати зусилля для залучення спільної аудиторії.',
    options: [
      {
        id: 'joint-integration',
        label: 'Запустити спільну інтеграцію та промо-кампанію',
        cost: 850,
        description: 'Вартість: $850 | Дохід: +$1500 | Репутація: +7 | Якість: +5',
        financialImpact: 1500,
        reputationImpact: 7,
        productImpact: 5,
        satisfactionImpact: 0,
      },
      {
        id: 'newsletter-swap',
        label: 'Обмежитися взаємною згадкою у розсилці',
        cost: 0,
        description: 'Безкоштовно | Дохід: +$300 | Репутація: +3',
        financialImpact: 300,
        reputationImpact: 3,
        productImpact: 0,
        satisfactionImpact: 0,
      },
    ],
  },
];

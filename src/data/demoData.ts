import { AppSettings, DemoScenario, Order, PrintJob, ShipmentState } from '../types';

export const PRODUCT_IMAGES = {
  thermoMug: '/src/assets/images/product_thermo_mug_1798059550900.jpg',
  linenPillow: '/src/assets/images/product_linen_pillow_1798059551979.jpg',
  ceramicVase: '/src/assets/images/product_ceramic_vase_1798059553542.jpg',
  deskOrganizer: '/src/assets/images/product_desk_organizer_1798059553795.jpg',
  aromaCandle: '/src/assets/images/product_aroma_candle_1798059553039.jpg',
  travelPouch: '/src/assets/images/product_travel_pouch_1798059553131.jpg',
};

export const DEMO_SCENARIOS: Array<{
  id: DemoScenario;
  label: string;
}> = [
  { id: 'normal', label: 'Обычный день' },
  { id: 'loading', label: 'Загрузка' },
  { id: 'empty', label: 'Нет заказов' },
  { id: 'offline', label: 'Нет сети' },
  { id: 'api_error', label: 'Ошибка WB' },
  { id: 'printer_off', label: 'Принтер выкл.' },
  { id: 'marking', label: 'Нужен код' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    externalId: 'WB-DEMO-001',
    postingCode: 'DEMO-001',
    marketplace: 'wb',
    marketplaceStatus: 'Новый заказ',
    status: 'new',
    items: [
      {
        id: 'itm-1',
        name: 'Термокружка стальная «Север» 450 мл',
        sku: 'TM-GR-450',
        qty: 1,
        priceRub: 1490,
        variant: 'Графит',
        imageUrl: PRODUCT_IMAGES.thermoMug,
      },
    ],
    totalRub: 1490,
    quantity: 1,
    createdAt: 'Сегодня, 10:14',
    deadlineLabel: 'До 18:00',
    deadlineUrgent: true,
    isPacked: false,
    barcode: '2009000000018',
    sortCode: 'ПДЛ · 14',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
  },
  {
    id: 'ord-102',
    externalId: 'OZ-DEMO-002',
    postingCode: 'DEMO-002',
    marketplace: 'ozon',
    marketplaceStatus: 'Новый заказ',
    status: 'new',
    items: [
      {
        id: 'itm-2',
        name: 'Свеча соевая «Кедр и бергамот»',
        sku: 'CN-AM-220',
        qty: 2,
        priceRub: 980,
        variant: '220 г',
        imageUrl: PRODUCT_IMAGES.aromaCandle,
      },
    ],
    totalRub: 1960,
    quantity: 2,
    createdAt: 'Сегодня, 10:32',
    deadlineLabel: 'До 19:00',
    deadlineUrgent: true,
    isPacked: false,
    barcode: '2009000000025',
    sortCode: 'ЮЖН · A2',
    warehouse: 'Подольск',
  },
  {
    id: 'ord-103',
    externalId: 'WB-DEMO-003',
    postingCode: 'DEMO-003',
    marketplace: 'wb',
    marketplaceStatus: 'Новый заказ',
    status: 'new',
    items: [
      {
        id: 'itm-3',
        name: 'Органайзер настольный из ореха',
        sku: 'OR-WL-104',
        qty: 1,
        priceRub: 2390,
        variant: 'Тёмный орех',
        imageUrl: PRODUCT_IMAGES.deskOrganizer,
      },
    ],
    totalRub: 2390,
    quantity: 1,
    createdAt: 'Сегодня, 11:05',
    deadlineLabel: 'Завтра, 14:00',
    isPacked: false,
    barcode: '2009000000032',
    sortCode: 'ПДЛ · 08',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
  },
  {
    id: 'ord-104',
    externalId: 'WB-DEMO-004',
    postingCode: 'DEMO-004',
    marketplace: 'wb',
    marketplaceStatus: 'Ждёт печати',
    status: 'ready',
    items: [
      {
        id: 'itm-4',
        name: 'Ваза керамическая 21 см',
        sku: 'VZ-IV-210',
        qty: 1,
        priceRub: 1850,
        variant: 'Белая матовая',
        imageUrl: PRODUCT_IMAGES.ceramicVase,
      },
    ],
    totalRub: 1850,
    quantity: 1,
    createdAt: 'Сегодня, 09:20',
    deadlineLabel: 'До 18:00',
    deadlineUrgent: true,
    isPacked: true,
    barcode: '2009000000049',
    sortCode: 'ПДЛ · 14',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
  },
  {
    id: 'ord-105',
    externalId: 'OZ-DEMO-005',
    postingCode: 'DEMO-005',
    marketplace: 'ozon',
    marketplaceStatus: 'Ждёт печати',
    status: 'ready',
    items: [
      {
        id: 'itm-5',
        name: 'Косметичка дорожная влагозащитная',
        sku: 'TP-CH-031',
        qty: 1,
        priceRub: 1290,
        variant: 'Серая',
        imageUrl: PRODUCT_IMAGES.travelPouch,
      },
    ],
    totalRub: 1290,
    quantity: 1,
    createdAt: 'Сегодня, 09:42',
    deadlineLabel: 'До 19:00',
    isPacked: true,
    barcode: '2009000000056',
    sortCode: 'ЮЖН · B1',
    warehouse: 'Подольск',
  },
  {
    id: 'ord-106',
    externalId: 'WB-DEMO-006',
    postingCode: 'DEMO-006',
    marketplace: 'wb',
    marketplaceStatus: 'Ждёт печати',
    status: 'ready',
    items: [
      {
        id: 'itm-6',
        name: 'Термокружка стальная «Север» 450 мл',
        sku: 'TM-GR-450',
        qty: 2,
        priceRub: 1490,
        variant: 'Графит',
        imageUrl: PRODUCT_IMAGES.thermoMug,
      },
    ],
    totalRub: 2980,
    quantity: 2,
    createdAt: 'Сегодня, 08:55',
    deadlineLabel: 'До 18:00',
    isPacked: true,
    barcode: '2009000000063',
    sortCode: 'ПДЛ · 14',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
  },
  {
    id: 'ord-107',
    externalId: 'OZ-DEMO-007',
    postingCode: 'DEMO-007',
    marketplace: 'ozon',
    marketplaceStatus: 'Ждёт печати',
    status: 'ready',
    items: [
      {
        id: 'itm-7',
        name: 'Органайзер настольный из ореха',
        sku: 'OR-WL-104',
        qty: 1,
        priceRub: 2390,
        variant: 'Тёмный орех',
        imageUrl: PRODUCT_IMAGES.deskOrganizer,
      },
      {
        id: 'itm-7b',
        name: 'Свеча соевая «Кедр и бергамот»',
        sku: 'CN-AM-220',
        qty: 1,
        priceRub: 980,
        variant: '220 г',
        imageUrl: PRODUCT_IMAGES.aromaCandle,
      },
    ],
    totalRub: 3370,
    quantity: 2,
    createdAt: 'Сегодня, 08:40',
    deadlineLabel: 'До 19:00',
    isPacked: true,
    barcode: '2009000000070',
    sortCode: 'ЮЖН · A2',
    warehouse: 'Подольск',
  },
  {
    id: 'ord-108',
    externalId: 'WB-DEMO-008',
    postingCode: 'DEMO-008',
    marketplace: 'wb',
    marketplaceStatus: 'Нужен код с упаковки',
    status: 'needs_review',
    items: [
      {
        id: 'itm-8',
        name: 'Наволочка изо льна 50×70 см',
        sku: 'LN-OT-507',
        qty: 2,
        priceRub: 1120,
        variant: 'Бежевая',
        imageUrl: PRODUCT_IMAGES.linenPillow,
      },
    ],
    totalRub: 2240,
    quantity: 2,
    createdAt: 'Вчера, 21:48',
    deadlineLabel: 'До 18:00',
    deadlineUrgent: true,
    isPacked: false,
    barcode: '2009000000087',
    sortCode: 'ПДЛ · 03',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
    requiresMarking: true,
    issueTitle: 'Нужен код «Честный ЗНАК»',
    issueDescription: 'Добавьте код с упаковки, чтобы напечатать этикетку.',
  },
  {
    id: 'ord-109',
    externalId: 'WB-DEMO-009',
    postingCode: 'DEMO-009',
    marketplace: 'wb',
    marketplaceStatus: 'Готово к сдаче',
    status: 'printed',
    items: [
      {
        id: 'itm-9',
        name: 'Свеча соевая «Кедр и бергамот»',
        sku: 'CN-AM-220',
        qty: 1,
        priceRub: 980,
        variant: '220 г',
        imageUrl: PRODUCT_IMAGES.aromaCandle,
      },
    ],
    totalRub: 980,
    quantity: 1,
    createdAt: 'Вчера, 19:15',
    deadlineLabel: 'До 18:00',
    isPacked: true,
    barcode: '2009000000094',
    sortCode: 'ПДЛ · 14',
    warehouse: 'Подольск',
    supplyId: 'DEMO-SUP-001',
    printedAt: 'Сегодня, 08:12',
  },
  {
    id: 'ord-110',
    externalId: 'OZ-DEMO-010',
    postingCode: 'DEMO-010',
    marketplace: 'ozon',
    marketplaceStatus: 'Готово к сдаче',
    status: 'printed',
    items: [
      {
        id: 'itm-10',
        name: 'Ваза керамическая 21 см',
        sku: 'VZ-IV-210',
        qty: 1,
        priceRub: 1850,
        variant: 'Белая матовая',
        imageUrl: PRODUCT_IMAGES.ceramicVase,
      },
    ],
    totalRub: 1850,
    quantity: 1,
    createdAt: 'Вчера, 18:02',
    deadlineLabel: 'До 19:00',
    isPacked: true,
    barcode: '2009000000100',
    sortCode: 'ЮЖН · B1',
    warehouse: 'Подольск',
    printedAt: 'Сегодня, 08:14',
  },
  {
    id: 'ord-111',
    externalId: 'OZ-DEMO-011',
    postingCode: 'DEMO-011',
    marketplace: 'ozon',
    marketplaceStatus: 'Готово к сдаче',
    status: 'printed',
    items: [
      {
        id: 'itm-11',
        name: 'Косметичка дорожная влагозащитная',
        sku: 'TP-CH-031',
        qty: 3,
        priceRub: 1290,
        variant: 'Серая',
        imageUrl: PRODUCT_IMAGES.travelPouch,
      },
    ],
    totalRub: 3870,
    quantity: 3,
    createdAt: 'Вчера, 16:40',
    deadlineLabel: 'До 19:00',
    isPacked: true,
    barcode: '2009000000117',
    sortCode: 'ЮЖН · A2',
    warehouse: 'Подольск',
    printedAt: 'Сегодня, 08:15',
  },
];

export const INITIAL_PRINT_JOBS: PrintJob[] = [
  {
    id: 'job-201',
    orderId: 'ord-104',
    title: 'WB-28490977',
    subtitle: 'Ваза керамическая 21 см · 1 шт.',
    marketplace: 'wb',
    kind: 'order_label',
    labelSize: '58x40',
    status: 'waiting',
    copies: 1,
    createdAt: '11:02',
    barcode: '2009000000049',
    sortCode: 'ПДЛ · 14',
  },
  {
    id: 'job-202',
    orderId: 'ord-105',
    title: 'OZ-74818850',
    subtitle: 'Косметичка дорожная · 1 шт.',
    marketplace: 'ozon',
    kind: 'order_label',
    labelSize: '75x120',
    status: 'waiting',
    copies: 1,
    createdAt: '11:04',
    barcode: '2009000000056',
    sortCode: 'ЮЖН · B1',
  },
  {
    id: 'job-203',
    orderId: 'ord-108',
    title: 'WB-28490805',
    subtitle: 'Наволочка изо льна · 2 шт.',
    marketplace: 'wb',
    kind: 'order_label',
    labelSize: '58x40',
    status: 'check',
    copies: 1,
    createdAt: '10:50',
    errorNote: 'Нужен код «Честный ЗНАК»',
    barcode: '2009000000087',
    sortCode: 'ПДЛ · 03',
  },
  {
    id: 'job-204',
    orderId: 'ord-106',
    title: 'WB-28490912',
    subtitle: 'Термокружка «Север» · 2 шт.',
    marketplace: 'wb',
    kind: 'order_label',
    labelSize: '58x40',
    status: 'sent',
    copies: 1,
    createdAt: '11:06',
    barcode: '2009000000063',
    sortCode: 'ПДЛ · 14',
  },
  {
    id: 'job-205',
    orderId: 'ord-111',
    title: 'OZ-74817712',
    subtitle: 'Косметичка дорожная · 3 шт.',
    marketplace: 'ozon',
    kind: 'order_label',
    labelSize: '75x120',
    status: 'done',
    copies: 1,
    createdAt: '08:15',
    barcode: '2009000000117',
    sortCode: 'ЮЖН · A2',
  },
  {
    id: 'job-206',
    orderId: 'ord-110',
    title: 'OZ-74817940',
    subtitle: 'Ваза керамическая · 1 шт.',
    marketplace: 'ozon',
    kind: 'order_label',
    labelSize: '75x120',
    status: 'done',
    copies: 1,
    createdAt: '08:14',
    barcode: '2009000000100',
    sortCode: 'ЮЖН · B1',
  },
  {
    id: 'job-207',
    orderId: 'ord-109',
    title: 'WB-28490433',
    subtitle: 'Свеча соевая · 1 шт.',
    marketplace: 'wb',
    kind: 'order_label',
    labelSize: '58x40',
    status: 'done',
    copies: 1,
    createdAt: '08:12',
    barcode: '2009000000094',
    sortCode: 'ПДЛ · 14',
  },
];

export const INITIAL_SHIPMENT: ShipmentState = {
  wbSupplyId: 'WB-108492',
  wbBoxCode: 'КОРОБ-1',
  wbBoxPrinted: false,
  wbClosed: false,
  wbDropoffPoint: 'ул. Кирова, 42',
  wbChecklist: {
    packed: true,
    labeled: false,
    counted: false,
  },
  ozonHandoverTime: '17:00 – 19:00',
  ozonDropoffPoint: 'пр. Ленина, 118',
  ozonActPrepared: false,
  ozonConfirmed: false,
};

export const INITIAL_SETTINGS: AppSettings = {
  wbConnected: true,
  wbShopName: 'ИП Смирнов А. В.',
  wbApiKeyMasked: 'wb_••••••••94f2',
  wbLastSync: '2 мин назад',
  ozonConnected: true,
  ozonClientIdMasked: '184•••42',
  ozonApiKeyMasked: 'oz_••••••••a1c7',
  ozonLastSync: '2 мин назад',
  warehouse: 'Подольск',
  printerName: 'Xprinter XP-365B',
  labelSize: '58x40',
  autoPrint: false,
  runInTray: true,
  startWithWindows: true,
  soundAlerts: true,
};

export const WAREHOUSE_OPTIONS = ['Подольск', 'Щербинка', 'Климовск'];

export const PRINTER_OPTIONS = [
  'Xprinter XP-365B',
  'TSC TE200',
  'Atol BP21',
  'Сохранить в PDF',
];

export const LABEL_SIZE_OPTIONS: Array<{
  value: '58x40' | '75x120' | '100x150';
  label: string;
  note: string;
}> = [
  { value: '58x40', label: '58 × 40 мм', note: 'Для WB' },
  { value: '75x120', label: '75 × 120 мм', note: 'Для Ozon' },
  { value: '100x150', label: '100 × 150 мм', note: 'Для коробки' },
];

export const INITIAL_LABEL_ROLL = {
  capacity: 500,
  remaining: 437,
};

export const INITIAL_NOTES = [
  { id: 'note-1', text: 'Докупить широкий скотч', done: false },
  { id: 'note-2', text: 'Пупырка для вазы', done: false },
];

export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
}

export function getStatusLabel(status: Order['status']): string {
  switch (status) {
    case 'new':
      return 'Новый';
    case 'ready':
      return 'К печати';
    case 'needs_review':
      return 'Нужен код';
    case 'printed':
      return 'Готово';
    case 'shipped':
      return 'Сдано';
  }
}

export function getLabelSizeTitle(size: '58x40' | '75x120' | '100x150'): string {
  switch (size) {
    case '58x40':
      return '58 × 40 мм';
    case '75x120':
      return '75 × 120 мм';
    case '100x150':
      return '100 × 150 мм';
  }
}

export type Marketplace = 'wb' | 'ozon';

export type OrderStatus = 'new' | 'ready' | 'needs_review' | 'printed' | 'shipped';

export type NavTab = 'orders' | 'shipments' | 'print';

export type DemoScenario =
  | 'normal'
  | 'loading'
  | 'empty'
  | 'offline'
  | 'api_error'
  | 'printer_off'
  | 'marking';

export type LabelSize = '58x40' | '75x120' | '100x150';

export type PrintJobStatus = 'waiting' | 'sent' | 'check' | 'done';

export interface OrderItem {
  id: string;
  name: string;
  sku: string;
  qty: number;
  priceRub: number;
  variant: string;
  imageUrl?: string;
}

export interface Order {
  id: string;
  externalId: string;
  postingCode: string;
  marketplace: Marketplace;
  marketplaceStatus: string;
  status: OrderStatus;
  items: OrderItem[];
  totalRub: number;
  quantity: number;
  createdAt: string;
  deadlineLabel: string;
  deadlineUrgent?: boolean;
  isPacked: boolean;
  barcode: string;
  sortCode: string;
  warehouse: string;
  supplyId?: string;
  issueTitle?: string;
  issueDescription?: string;
  requiresMarking?: boolean;
  markingCode?: string;
  certificateNote?: string;
  printedAt?: string;
}

export interface PrintJob {
  id: string;
  orderId?: string;
  title: string;
  subtitle: string;
  marketplace?: Marketplace | 'system';
  kind: 'order_label' | 'wb_box' | 'ozon_act' | 'test';
  labelSize: LabelSize;
  status: PrintJobStatus;
  copies: number;
  createdAt: string;
  errorNote?: string;
  barcode: string;
  sortCode?: string;
}

export interface ShipmentState {
  wbSupplyId: string;
  wbBoxCode: string;
  wbBoxPrinted: boolean;
  wbClosed: boolean;
  wbDropoffPoint: string;
  wbChecklist: {
    packed: boolean;
    labeled: boolean;
    counted: boolean;
  };
  ozonHandoverTime: string;
  ozonDropoffPoint: string;
  ozonActPrepared: boolean;
  ozonConfirmed: boolean;
}

export interface AppSettings {
  wbConnected: boolean;
  wbShopName: string;
  wbApiKeyMasked: string;
  wbLastSync: string;
  ozonConnected: boolean;
  ozonClientIdMasked: string;
  ozonApiKeyMasked: string;
  ozonLastSync: string;
  warehouse: string;
  printerName: string;
  labelSize: LabelSize;
  autoPrint: boolean;
  runInTray: boolean;
  startWithWindows: boolean;
  soundAlerts: boolean;
}

export interface LabelPreviewData {
  title: string;
  subtitle: string;
  marketplace: Marketplace | 'system';
  kind: 'order_label' | 'wb_box' | 'ozon_act' | 'test';
  barcode: string;
  externalId: string;
  sortCode: string;
  sku?: string;
  qty?: number;
  labelSize: LabelSize;
  warehouse: string;
  deadlineLabel?: string;
}

export type MatrixTint = 'mint' | 'cyan' | 'amber';

export interface ShiftNote {
  id: string;
  text: string;
  done: boolean;
}

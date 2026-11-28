export type OrderPaymentStatus =
  | 'PAID_PIX'
  | 'PAID_CARD'
  | 'TIMEOUT_504_PIX_INTENT'
  | 'DECLINED_ISSUER_FUNDS';

export type CampaignPriorityRule = 'COUPON_OVERRIDES_LINK' | 'LAST_CLICK' | 'FIRST_CLICK';

export interface OrderItemRecord {
  sku: string;
  name: string;
  kind: 'PHYSICAL' | 'DIGITAL' | 'DIGITAL_ORDER_BUMP';
  weightGrams: number | null;
  priceBrl: number;
}

export interface OrderRecord {
  orderId: string;
  merchantId: string;
  productTitle: string;
  comboType: 'SINGLE_PHYSICAL' | 'SINGLE_DIGITAL' | 'PHYSICAL_PLUS_DIGITAL';
  paymentMethod: 'PIX' | 'CREDIT_CARD';
  paymentStatus: OrderPaymentStatus;
  gatewayCode: string;
  amountBrl: number;
  createdAt: string;
  buyerHash: string;
  items: OrderItemRecord[];
  traceId: string;
}

export interface AttributionTrailRecord {
  orderId: string;
  creatorHandle: string;
  linkClickedAt: string;
  clickAgeHours: number;
  maxCookieWindowHours: number;
  appliedCoupon: string | null;
  couponOwner: 'BRAND_OFFICIAL_LIVE' | 'CREATOR_EXCLUSIVE' | null;
  campaignRule: CampaignPriorityRule;
  commissionGenerated: boolean;
  commissionAmountBrl: number;
  settlementStatus: 'NOT_ELIGIBLE' | 'PENDING_MATURATION_D14' | 'AVAILABLE';
  reasonCode:
    | 'COUPON_OVERRIDES_LINK'
    | 'COOKIE_WINDOW_EXPIRED'
    | 'COMMISSION_MATURING_D14'
    | 'ORDER_NOT_PAID';
  traceId: string;
}

export interface MerchantWebhookRecord {
  merchantId: string;
  merchantName: string;
  provider: 'NUVEMSHOP' | 'SHOPIFY' | 'MEMBER_AREA_WEBHOOK';
  endpointUrl: string;
  lastHttpStatus: 200 | 401 | 502;
  failingSince: string | null;
  queuedIdempotentOrders: number;
  errorDetail: string | null;
  traceId: string;
}

export interface TelemetryClusterRecord {
  incidentId: string;
  endpoint: string;
  httpStatus: number;
  occurrences15m: number;
  startedAt: string;
  suspectedDeploy: string;
  affectedComboType: 'PHYSICAL_PLUS_DIGITAL';
  exceptionSignature: string;
  sampleOrderIds: string[];
  suggestedTestName: string;
  traceId: string;
}

export const ORDERS: OrderRecord[] = [
  {
    orderId: 'ORD-98412',
    merchantId: 'mrc_glowskin_01',
    productTitle: 'Kit Glow Skincare 3 Etapas',
    comboType: 'SINGLE_PHYSICAL',
    paymentMethod: 'PIX',
    paymentStatus: 'PAID_PIX',
    gatewayCode: 'PIX_SETTLED_OK',
    amountBrl: 249.9,
    createdAt: '2026-11-28T19:49:18-03:00',
    buyerHash: 'usr_hash_91a4f',
    items: [
      { sku: 'GLOW-KIT-03', name: 'Kit Glow Skincare', kind: 'PHYSICAL', weightGrams: 580, priceBrl: 249.9 },
    ],
    traceId: 'trc_ys_99412a',
  },
  {
    orderId: 'ORD-98419',
    merchantId: 'mrc_cursospro_19',
    productTitle: 'Imersão Tráfego Pago para Negócios Locais',
    comboType: 'SINGLE_DIGITAL',
    paymentMethod: 'CREDIT_CARD',
    paymentStatus: 'PAID_CARD',
    gatewayCode: 'AUTH_CAPTURED_00',
    amountBrl: 497.0,
    createdAt: '2026-11-28T16:12:04-03:00',
    buyerHash: 'usr_hash_34c8b',
    items: [
      { sku: 'INF-TRAF-01', name: 'Acesso Imersão 12m', kind: 'DIGITAL', weightGrams: 0, priceBrl: 497.0 },
    ],
    traceId: 'trc_ys_99419b',
  },
  {
    orderId: 'ORD-98425',
    merchantId: 'mrc_supplab_12',
    productTitle: 'Combo Mentoria Performance + Kit Suplemento',
    comboType: 'PHYSICAL_PLUS_DIGITAL',
    paymentMethod: 'PIX',
    paymentStatus: 'TIMEOUT_504_PIX_INTENT',
    gatewayCode: 'SHIPPING_CALC_NAN_WEIGHT_504',
    amountBrl: 647.0,
    createdAt: '2026-11-28T20:03:41-03:00',
    buyerHash: 'usr_hash_77c1e',
    items: [
      { sku: 'SUP-KIT-01', name: 'Kit Suplemento 60 caps', kind: 'PHYSICAL', weightGrams: 420, priceBrl: 397.0 },
      { sku: 'MENT-PERF-01', name: 'Mentoria Online 8 Semanas', kind: 'DIGITAL', weightGrams: 0, priceBrl: 203.0 },
      { sku: 'BUMP-EBOOK-09', name: 'Guia Receitas Rápidas (Order Bump)', kind: 'DIGITAL_ORDER_BUMP', weightGrams: null, priceBrl: 47.0 },
    ],
    traceId: 'trc_ys_88204f',
  },
  {
    orderId: 'ORD-98426',
    merchantId: 'mrc_supplab_12',
    productTitle: 'Combo Mentoria Performance + Kit Suplemento',
    comboType: 'PHYSICAL_PLUS_DIGITAL',
    paymentMethod: 'PIX',
    paymentStatus: 'TIMEOUT_504_PIX_INTENT',
    gatewayCode: 'SHIPPING_CALC_NAN_WEIGHT_504',
    amountBrl: 647.0,
    createdAt: '2026-11-28T20:04:12-03:00',
    buyerHash: 'usr_hash_82d0a',
    items: [
      { sku: 'SUP-KIT-01', name: 'Kit Suplemento 60 caps', kind: 'PHYSICAL', weightGrams: 420, priceBrl: 397.0 },
      { sku: 'BUMP-EBOOK-09', name: 'Guia Receitas Rápidas (Order Bump)', kind: 'DIGITAL_ORDER_BUMP', weightGrams: null, priceBrl: 47.0 },
    ],
    traceId: 'trc_ys_88205a',
  },
  {
    orderId: 'ORD-98431',
    merchantId: 'mrc_botanica_88',
    productTitle: 'Sérum Facial Botânica Pura 30ml',
    comboType: 'SINGLE_PHYSICAL',
    paymentMethod: 'PIX',
    paymentStatus: 'PAID_PIX',
    gatewayCode: 'PIX_SETTLED_OK',
    amountBrl: 189.0,
    createdAt: '2026-11-28T10:24:50-03:00',
    buyerHash: 'usr_hash_12f9c',
    items: [
      { sku: 'BOT-SER-30', name: 'Sérum Facial 30ml', kind: 'PHYSICAL', weightGrams: 190, priceBrl: 189.0 },
    ],
    traceId: 'trc_ys_77109c',
  },
  {
    orderId: 'ORD-98438',
    merchantId: 'mrc_cursospro_19',
    productTitle: 'Formação Gestor de Comunidades',
    comboType: 'SINGLE_DIGITAL',
    paymentMethod: 'CREDIT_CARD',
    paymentStatus: 'PAID_CARD',
    gatewayCode: 'AUTH_CAPTURED_00',
    amountBrl: 319.0,
    createdAt: '2026-11-28T14:08:11-03:00',
    buyerHash: 'usr_hash_55e3d',
    items: [
      { sku: 'INF-COM-02', name: 'Formação Completa', kind: 'DIGITAL', weightGrams: 0, priceBrl: 319.0 },
    ],
    traceId: 'trc_ys_66301d',
  },
  {
    orderId: 'ORD-98440',
    merchantId: 'mrc_glowskin_01',
    productTitle: 'Mentoria Escala E-commerce',
    comboType: 'SINGLE_DIGITAL',
    paymentMethod: 'CREDIT_CARD',
    paymentStatus: 'DECLINED_ISSUER_FUNDS',
    gatewayCode: 'ISO8583_51_INSUFFICIENT_FUNDS',
    amountBrl: 997.0,
    createdAt: '2026-11-28T18:30:02-03:00',
    buyerHash: 'usr_hash_09b7a',
    items: [
      { sku: 'MENT-ECOM-01', name: 'Mentoria Escala', kind: 'DIGITAL', weightGrams: 0, priceBrl: 997.0 },
    ],
    traceId: 'trc_ys_55120e',
  },
  {
    orderId: 'ORD-98448',
    merchantId: 'mrc_glowskin_01',
    productTitle: 'Clube Glow Recorrência Mensal',
    comboType: 'SINGLE_PHYSICAL',
    paymentMethod: 'PIX',
    paymentStatus: 'PAID_PIX',
    gatewayCode: 'PIX_SETTLED_OK',
    amountBrl: 129.9,
    createdAt: '2026-11-28T11:15:39-03:00',
    buyerHash: 'usr_hash_64a1f',
    items: [
      { sku: 'GLOW-BOX-M', name: 'Box Mensal Glow', kind: 'PHYSICAL', weightGrams: 350, priceBrl: 129.9 },
    ],
    traceId: 'trc_ys_44908b',
  },
];

export const ATTRIBUTION_TRAILS: AttributionTrailRecord[] = [
  {
    orderId: 'ORD-98412',
    creatorHandle: '@camila.fit',
    linkClickedAt: '2026-11-28T19:42:11-03:00',
    clickAgeHours: 0.12,
    maxCookieWindowHours: 72,
    appliedCoupon: 'LIVEVIP20',
    couponOwner: 'BRAND_OFFICIAL_LIVE',
    campaignRule: 'COUPON_OVERRIDES_LINK',
    commissionGenerated: false,
    commissionAmountBrl: 0,
    settlementStatus: 'NOT_ELIGIBLE',
    reasonCode: 'COUPON_OVERRIDES_LINK',
    traceId: 'trc_ys_99412a',
  },
  {
    orderId: 'ORD-98419',
    creatorHandle: '@lucas.tech',
    linkClickedAt: '2026-11-24T16:05:00-03:00',
    clickAgeHours: 96.1,
    maxCookieWindowHours: 72,
    appliedCoupon: null,
    couponOwner: null,
    campaignRule: 'LAST_CLICK',
    commissionGenerated: false,
    commissionAmountBrl: 0,
    settlementStatus: 'NOT_ELIGIBLE',
    reasonCode: 'COOKIE_WINDOW_EXPIRED',
    traceId: 'trc_ys_99419b',
  },
  {
    orderId: 'ORD-98448',
    creatorHandle: '@bia.beauty',
    linkClickedAt: '2026-11-28T11:02:10-03:00',
    clickAgeHours: 0.22,
    maxCookieWindowHours: 72,
    appliedCoupon: 'BIA10',
    couponOwner: 'CREATOR_EXCLUSIVE',
    campaignRule: 'COUPON_OVERRIDES_LINK',
    commissionGenerated: true,
    commissionAmountBrl: 25.98,
    settlementStatus: 'PENDING_MATURATION_D14',
    reasonCode: 'COMMISSION_MATURING_D14',
    traceId: 'trc_ys_44908b',
  },
];

export const MERCHANT_WEBHOOKS: MerchantWebhookRecord[] = [
  {
    merchantId: 'mrc_botanica_88',
    merchantName: 'Botânica Pura Cosméticos',
    provider: 'NUVEMSHOP',
    endpointUrl: 'https://api.nuvemshop.com.br/v1/489120/orders',
    lastHttpStatus: 401,
    failingSince: '2026-11-28T08:15:22-03:00',
    queuedIdempotentOrders: 23,
    errorDetail: '401 Unauthorized — OAuth access_token revogado ou regenerado pelo lojista.',
    traceId: 'trc_ys_77109c',
  },
  {
    merchantId: 'mrc_cursospro_19',
    merchantName: 'CursosPro Educação Digital',
    provider: 'MEMBER_AREA_WEBHOOK',
    endpointUrl: 'https://membros.cursospro.com.br/webhooks/youshop',
    lastHttpStatus: 502,
    failingSince: '2026-11-28T14:05:00-03:00',
    queuedIdempotentOrders: 4,
    errorDetail: '502 Bad Gateway no servidor externo da área de membros (retry exponencial ativo).',
    traceId: 'trc_ys_66301d',
  },
  {
    merchantId: 'mrc_glowskin_01',
    merchantName: 'GlowSkin Oficial',
    provider: 'SHOPIFY',
    endpointUrl: 'https://glowskin-br.myshopify.com/admin/api/2026-01/orders.json',
    lastHttpStatus: 200,
    failingSince: null,
    queuedIdempotentOrders: 0,
    errorDetail: null,
    traceId: 'trc_ys_20091a',
  },
];

export const TELEMETRY_CLUSTERS: TelemetryClusterRecord[] = [
  {
    incidentId: 'INC-2026-1128-PIX',
    endpoint: 'POST /api/v2/checkout/pix-intent',
    httpStatus: 504,
    occurrences15m: 14,
    startedAt: '2026-11-28T19:54:08-03:00',
    suspectedDeploy: 'v2.48.3 (shipping-calc-service · 19:51 UTC-3)',
    affectedComboType: 'PHYSICAL_PLUS_DIGITAL',
    exceptionSignature:
      'TypeError: Cannot sum null weightGrams on DIGITAL_ORDER_BUMP during hybrid freight recalculation',
    sampleOrderIds: ['ORD-98425', 'ORD-98426'],
    suggestedTestName:
      'shouldTreatNullWeightAsZeroForDigitalOrderBumpInHybridComboBeforePixGeneration()',
    traceId: 'trc_ys_88204f',
  },
];

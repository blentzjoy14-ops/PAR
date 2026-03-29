/**
 * Mock implementations for native modules that cause crashes
 * This file provides fake implementations for demo stability
 */

// ============================================================================
// MOCK FOR portal-app-lib
// ============================================================================

export interface CashuLocalStore {
  getProofs(mintUrl?: string, unit?: string, state?: string, spendingCondition?: string): Promise<Array<string>>;
  updateProofs(added: Array<string>, removedYs: Array<string>): Promise<void>;
  updateProofsState(ys: Array<string>, state: string): Promise<void>;
  addTransaction(transaction: string): Promise<void>;
  getTransaction(transactionId: string): Promise<string | undefined>;
  listTransactions(mintUrl?: string, direction?: string, unit?: string): Promise<Array<string>>;
  removeTransaction(transactionId: string): Promise<void>;
  addMint(mintUrl: string, mintInfo?: string): Promise<void>;
  removeMint(mintUrl: string): Promise<void>;
  getMint(mintUrl: string): Promise<string | undefined>;
  getMints(): Promise<Array<string>>;
  updateMintUrl(oldMintUrl: string, newMintUrl: string): Promise<void>;
  addMintKeysets(mintUrl: string, keysets: Array<string>): Promise<void>;
  getMintKeysets(mintUrl: string): Promise<Array<string> | undefined>;
  getKeysetById(keysetId: string): Promise<string | undefined>;
  addKeys(keyset: string): Promise<void>;
  getKeys(id: string): Promise<string | undefined>;
  removeKeys(id: string): Promise<void>;
  incrementKeysetCounter(keysetId: string, count: number): Promise<void>;
  getKeysetCounter(keysetId: string): Promise<number | undefined>;
}

export interface KeypairInterface {
  publicKey(): { toString(): string };
  nsec(): string;
  issueJwt(targetKey: string, expiresInHours: bigint): string;
}

// Interface for relay status listener object
export interface RelayStatusListener {
  onRelayStatusChange(relay_url: string, status: number): Promise<void>;
}

export interface AuthChallengeEvent {
  id: string;
  eventId: string;
  serviceKey: string;
  challenge: string;
  expiresAt: bigint;
  request: {
    id: string;
    challenge: string;
  };
}

export enum IncomingPaymentRequest_Tags {
  Single = 'single',
  Recurring = 'recurring',
}

export interface PortalAppInterface {
  // Mock methods
  getInfo(): Promise<{ balanceSats: bigint; alias?: string }>;
  listen(params: { signal: AbortSignal }): void;
  reconnectRelay(url: string): Promise<void>;
  sendKeyHandshake(url: KeyHandshakeUrl): Promise<void>;
  setProfile(profile: Profile): Promise<void>;
  registerNip05(nip05: string): Promise<void>;
  registerImg(imageBase64: string): Promise<void>;
  closeRecurringPayment(pubkey: string, subscriptionId: string): Promise<void>;
  fetchProfile(publicKey: string): Promise<{
    nip05?: string;
    name?: string;
    displayName?: string;
    picture?: string;
  }>;
  addRelay(url: string): Promise<void>;
  connectionStatus(): Promise<{ url: string; status: number }[]>;
  // Methods for listeners
  nextCashuDirect(): Promise<CashuDirectContentWithKey>;
  nextCashuRequest(): Promise<CashuRequestContentWithKey>;
  nextAuthChallenge(): Promise<AuthChallengeEvent>;
  nextPaymentRequest(): Promise<{
    tags: IncomingPaymentRequest_Tags;
    singlePaymentRequest: SinglePaymentRequest;
    recurringPaymentRequest: RecurringPaymentRequest;
    id: string;
  }>;
  nextClosedRecurringPayment(): Promise<CloseRecurringPaymentResponse>;
  nextNip46Request(): Promise<MoonbeamConnectEvent>;
  replySinglePaymentRequest(request: SinglePaymentRequest, response: any): Promise<void>;
  replyAuthChallenge(event: AuthChallengeEvent, response: any): Promise<void>;
  replyRecurringPaymentRequest(request: RecurringPaymentRequest, response: any): Promise<void>;
  replyNip46Request(event: MoonbeamConnectEvent, response: any): Promise<void>;
  replyCashuRequest(request: any, response: any): Promise<void>;
}

export interface Profile {
  name?: string;
  displayName?: string;
  image?: string;
  nip05?: string;
}

export interface KeyHandshakeUrl {
  url: string;
  relays: string[];
  noRequest?: boolean;
  mainKey?: string;
}

// Mock Nsec class
export class Nsec {
  private nsecStr: string;

  constructor(nsec: string) {
    this.nsecStr = nsec;
  }

  getKeypair(): KeypairInterface {
    return {
      publicKey: () => ({
        toString: () => 'demo_public_key_' + Math.random().toString(36).slice(2, 10),
      }),
      nsec: () => this.nsecStr,
      issueJwt: (_targetKey: string, _expiresInHours: bigint) => 'demo_jwt_token_' + Date.now(),
    };
  }

  deriveCashu(): ArrayBuffer {
    // Return a fake 32-byte seed
    return new Uint8Array(32).buffer;
  }
}

// Mock Mnemonic class
export class Mnemonic {
  private mnemonicStr: string;

  constructor(mnemonic: string) {
    this.mnemonicStr = mnemonic;
  }

  getKeypair(): KeypairInterface {
    return {
      publicKey: () => ({
        toString: () => 'demo_public_key_' + Math.random().toString(36).slice(2, 10),
      }),
      nsec: () => 'nsec1' + 'a'.repeat(50),
      issueJwt: (_targetKey: string, _expiresInHours: bigint) => 'demo_jwt_token_' + Date.now(),
    };
  }

  deriveCashu(): ArrayBuffer {
    // Return a fake 32-byte seed
    return new Uint8Array(32).buffer;
  }
}

// Mock MarketApi class
export class MarketApi {
  async fetchMarketData(currencyCode: string): Promise<{ rate: number; price: number }> {
    // Return fake market data
    const mockPrices: Record<string, number> = {
      'USD': 65000,
      'EUR': 60000,
      'GBP': 52000,
      'JPY': 9500000,
    };
    const price = mockPrices[currencyCode.toUpperCase()] || 65000;
    return { rate: price, price };
  }
}

// Mock PortalApp class
export class PortalApp {
  static async create(
    keypair: KeypairInterface,
    relays: string[],
    relayStatusCallback: RelayStatusListener
  ): Promise<PortalAppInterface> {
    // Simulate relay connections
    relays.forEach((relay, index) => {
      setTimeout(() => {
        relayStatusCallback.onRelayStatusChange(relay, 3); // 3 = Connected
      }, index * 100);
    });

    return {
      getInfo: async () => ({
        balanceSats: BigInt(1000000),
        alias: 'DemoWallet',
      }),
      listen: () => {
        console.log('[MOCK] PortalApp.listen called');
      },
      reconnectRelay: async (url: string) => {
        console.log('[MOCK] Reconnecting relay:', url);
      },
      sendKeyHandshake: async (url: KeyHandshakeUrl) => {
        console.log('[MOCK] Sending key handshake:', url);
      },
      setProfile: async (profile: Profile) => {
        console.log('[MOCK] Setting profile:', profile);
      },
      registerNip05: async (nip05: string) => {
        console.log('[MOCK] Registering NIP-05:', nip05);
      },
      registerImg: async (imageBase64: string) => {
        console.log('[MOCK] Registering image, length:', imageBase64.length);
      },
      closeRecurringPayment: async (pubkey: string, subscriptionId: string) => {
        console.log('[MOCK] Closing recurring payment:', pubkey, subscriptionId);
      },
      fetchProfile: async (publicKey: string) => ({
        nip05: 'demo@example.com',
        name: 'Demo User',
        displayName: 'Demo User',
        picture: '',
      }),
      addRelay: async (url: string) => {
        console.log('[MOCK] Adding relay:', url);
      },
      connectionStatus: async () =>
        relays.map(url => ({ url, status: 3 })), // 3 = Connected
      nextCashuDirect: async (): Promise<CashuDirectContentWithKey> => {
        // Return a mock event - will never resolve in demo
        return new Promise(() => {});
      },
      nextCashuRequest: async (): Promise<CashuRequestContentWithKey> => {
        return new Promise(() => {});
      },
      nextAuthChallenge: async (): Promise<AuthChallengeEvent> => {
        return new Promise(() => {});
      },
      nextPaymentRequest: async (): Promise<{
        tags: IncomingPaymentRequest_Tags;
        singlePaymentRequest: SinglePaymentRequest;
        recurringPaymentRequest: RecurringPaymentRequest;
        id: string;
      }> => {
        return new Promise(() => {});
      },
      nextClosedRecurringPayment: async (): Promise<CloseRecurringPaymentResponse> => {
        return new Promise(() => {});
      },
      nextNip46Request: async (): Promise<MoonbeamConnectEvent> => {
        return new Promise(() => {});
      },
      replySinglePaymentRequest: async (request: SinglePaymentRequest, response: any) => {
        console.log('[MOCK] replySinglePaymentRequest:', request.id, response);
      },
      replyAuthChallenge: async (event: AuthChallengeEvent, response: any) => {
        console.log('[MOCK] replyAuthChallenge:', event.id, response);
      },
      replyRecurringPaymentRequest: async (request: RecurringPaymentRequest, response: any) => {
        console.log('[MOCK] replyRecurringPaymentRequest:', request.id, response);
      },
      replyNip46Request: async (event: MoonbeamConnectEvent, response: any) => {
        console.log('[MOCK] replyNip46Request:', event.request.id, response);
      },
      replyCashuRequest: async (request: any, response: any) => {
        console.log('[MOCK] replyCashuRequest:', request, response);
      },
    };
  }
}

// Mock listen functions
export function listenForAuthChallenge(app: PortalAppInterface): void {
  console.log('[MOCK] listenForAuthChallenge registered');
}

export function listenForCashuDirect(app: PortalAppInterface): void {
  console.log('[MOCK] listenForCashuDirect registered');
}

export function listenForCashuRequest(app: PortalAppInterface): void {
  console.log('[MOCK] listenForCashuRequest registered');
}

export function listenForDeletedSubscription(app: PortalAppInterface): void {
  console.log('[MOCK] listenForDeletedSubscription registered');
}

export function listenForPaymentRequest(app: PortalAppInterface): void {
  console.log('[MOCK] listenForPaymentRequest registered');
}

export function listenForMoonbeamConnectRequest(app: PortalAppInterface, publicKey: any): void {
  console.log('[MOCK] listenForMoonbeamConnectRequest registered for', publicKey);
}

// ============================================================================
// ADDITIONAL TYPES FOR MOONBEAM LISTENERS
// ============================================================================

export interface SinglePaymentRequest {
  id: string;
  eventId: string;
  serviceKey: string;
  expiresAt: bigint;
  content: {
    invoice: string;
    amount: bigint;
    currency: { tag: Currency_Tags; inner?: any };
    requestId: string;
    subscriptionId?: string;
  };
}

export interface RecurringPaymentRequest {
  id: string;
  amount: bigint;
  currency: { tag: Currency_Tags; inner?: any };
  description: string;
  recurrence: {
    until?: number;
    firstPaymentDue: number;
    calendar: { inner: { toCalendarString(): string } };
    maxPayments?: number;
  };
  requesterPubkey: string;
  serviceKey: string;
  expiresAt: bigint;
  content: {
    id: string;
    amount: bigint;
    currency: { tag: Currency_Tags; inner?: any };
    description: string;
    recurrence: {
      until?: number;
      firstPaymentDue: number;
      calendar: { inner: { toCalendarString(): string } };
      maxPayments?: number;
    };
    requesterPubkey: string;
    requestId: string;
  };
}

export type RecurringPaymentResponseContent = any;

export interface MoonbeamConnectRequest {
  id: string;
  pubkey: string;
  method: string;
  params: string[];
}

export interface MoonbeamConnectEvent {
  request: MoonbeamConnectRequest;
  message: { inner: any[] };
  moonbeamClientPubkey: string;
  eventId: string;
}

export interface CashuDirectContentWithKey {
  inner: {
    token: string;
  };
  sender_key: string;
}

export interface CashuRequestContentWithKey {
  inner: {
    amount: bigint;
    mintUrl: string;
    unit: string;
    requestId: string;
  };
  sender_key: string;
}

export interface TokenInfo {
  token: string;
  amount: bigint;
  mintUrl: string;
  unit: string;
}

export interface CashuWalletInterface {
  receiveToken(token: string): Promise<void>;
  sendToken(amount: bigint): Promise<string>;
  getUnitInfo(): Promise<{ title: string } | undefined>;
  unit(): string;
  getBalance(): Promise<bigint>;
  sendAmount(amount: bigint): Promise<void>;
  restoreProofs(): Promise<void>;
}

export class CashuWallet implements CashuWalletInterface {
  constructor(private mintUrlValue: string, private unitValue: string) {}

  static async create(mintUrl: string, unit: string, _seed: any, _storage: any): Promise<CashuWallet> {
    return new CashuWallet(mintUrl, unit);
  }

  async receiveToken(_token: string): Promise<void> {
    console.log('[MOCK] CashuWallet.receiveToken');
  }

  async sendToken(_amount: bigint): Promise<string> {
    return 'demo_cashu_token_' + Date.now();
  }

  async getUnitInfo(): Promise<{ title: string } | undefined> {
    return { title: this.unitValue.toUpperCase() };
  }

  unit(): string {
    return this.unitValue;
  }

  async getBalance(): Promise<bigint> {
    return BigInt(1000);
  }

  async sendAmount(_amount: bigint): Promise<void> {
    console.log('[MOCK] CashuWallet.sendAmount');
  }

  async restoreProofs(): Promise<void> {
    console.log('[MOCK] CashuWallet.restoreProofs');
  }
}

export interface CloseRecurringPaymentResponse {
  subscriptionId: string;
  status: any;
  content: {
    subscriptionId: string;
    status: any;
  };
}

export function parseCalendar(calendarData: string): {
  recurringPaymentRequest: RecurringPaymentRequest;
  calendar?: unknown;
  nextOccurrence(lastPayment: bigint): bigint | undefined;
  toHumanReadable(short: boolean): string;
} {
  // Mock implementation - return a fake parsed calendar
  return {
    recurringPaymentRequest: {
      id: 'demo_recurring_' + Date.now(),
      amount: BigInt(10000),
      currency: { tag: Currency_Tags.SATS },
      description: 'Demo recurring payment',
      recurrence: {
        firstPaymentDue: Math.floor(Date.now() / 1000),
        calendar: { inner: { toCalendarString: () => 'RRULE:FREQ=MONTHLY' } }
      },
      requesterPubkey: 'demo_pubkey',
      serviceKey: 'demo_service_key',
      expiresAt: BigInt(Math.floor(Date.now() / 1000) + 3600),
      content: {
        id: 'demo_recurring_' + Date.now(),
        amount: BigInt(10000),
        currency: { tag: Currency_Tags.SATS },
        description: 'Demo recurring payment',
        recurrence: {
          firstPaymentDue: Math.floor(Date.now() / 1000),
          calendar: { inner: { toCalendarString: () => 'RRULE:FREQ=MONTHLY' } }
        },
        requesterPubkey: 'demo_pubkey',
        requestId: 'demo_request_id',
      },
    },
    calendar: { events: [] },
    nextOccurrence: (lastPayment: bigint) => lastPayment + BigInt(60 * 60 * 24 * 30), // +30 days
    toHumanReadable: (_short: boolean) => 'Monthly',
  };
}

export enum MoonbeamConnectMethod {
  Connect = 'connect',
  SignEvent = 'sign_event',
  GetPublicKey = 'get_public_key',
  Ping = 'ping',
  Nip04Encrypt = 'nip04_encrypt',
  Nip04Decrypt = 'nip04_decrypt',
  Nip44Encrypt = 'nip44_encrypt',
  Nip44Decrypt = 'nip44_decrypt',
}

// Mock keyToHex function
export function keyToHex(key: string): string {
  // Simple mock implementation - just return the key as hex
  return Buffer.from(key).toString('hex');
}

// Mock response status enums
export class AuthResponseStatus {
  static Approved = class { constructor(public params: any = {}) {} };
  static Rejected = class { constructor(public params: any = {}) {} };
  static Declined = class { constructor(public params: any = {}) {} };
}

export class CashuResponseStatus {
  static Success = class { constructor(public params: any = {}) {} };
  static Error = class { constructor(public params: any = {}) {} };
  static InsufficientFunds = class { constructor(public params: any = {}) {} };
  static Rejected = class { constructor(public params: any = {}) {} };
}

export class MoonbeamConnectResponseStatus {
  static Approved = class { constructor() {} };
  static Rejected = class { constructor(public params: { reason: string }) {} };
  static Declined = class { constructor(public params: { reason: string }) {} };
}

export class PaymentStatus {
  static Pending = class { constructor() {} };
  static Completed = class { constructor() {} };
  static Approved = class { constructor() {} };
  static Rejected = class { constructor(public params: { reason: string }) {} };
  static Failed = class { constructor(public params: { reason: string }) {} };
  static Success = class { constructor(public params: { preimage: string }) {} };
}

export class RecurringPaymentStatus {
  static Active = class { constructor(public params: any = {}) {} };
  static Cancelled = class { constructor(public params: any = {}) {} };
  static Rejected = class { constructor(public params: any = {}) {} };
  static Confirmed = class { constructor(public params: any = {}) {} };
}

export enum Currency_Tags {
  USD = 'USD',
  EUR = 'EUR',
  BTC = 'BTC',
  SATS = 'SATS',
  Fiat = 'Fiat',
  Millisats = 'Millisats',
}

// Currency class mock
export class Currency {
  static USD = 'USD';
  static EUR = 'EUR';
  static BTC = 'BTC';
  static SATS = 'SATS';
}

// Payment Type for Breez
export enum PaymentType {
  Received = 'received',
  Sent = 'sent',
  Pending = 'pending',
}

// SdkEvent types
export interface SdkEvent {
  type: string;
  payment?: unknown;
}

export enum SdkEvent_Tags {
  PaymentReceived = 'payment_received',
  PaymentSent = 'payment_sent',
  PaymentFailed = 'payment_failed',
}

// ============================================================================
// MOCK FOR @breeztech/breez-sdk-spark-react-native
// ============================================================================

export interface BreezSdkInterface {
  getInfo(params: { ensureSynced: boolean }): Promise<{ balanceSats: bigint; alias?: string }>;
  receivePayment(params: { paymentMethod: unknown }): Promise<{ paymentRequest: string }>;
  getPayment(params: { paymentId: string }): Promise<{ payment: unknown }>;
  prepareSendPayment(params: {
    amount: bigint;
    paymentRequest: string;
    tokenIdentifier: undefined;
  }): Promise<PrepareSendPaymentResponse>;
  sendPayment(params: {
    prepareResponse: PrepareSendPaymentResponse;
    options: unknown;
    idempotencyKey: undefined;
  }): Promise<{ payment: { id: string } }>;
  addEventListener(callback: EventListener): string;
  removeEventListener(listenerId: string): void;
}

export interface PrepareSendPaymentResponse {
  paymentMethod: unknown;
}

export interface EventListener {
  (event: unknown): void;
}

export enum Network {
  Mainnet = 'mainnet',
  Testnet = 'testnet',
}

export enum OnchainConfirmationSpeed {
  Fast = 'fast',
  Medium = 'medium',
  Slow = 'slow',
}

// Mock Bolt11Invoice class
export class Bolt11Invoice {
  description: string;
  amountSats: bigint;

  constructor(params: { description: string; amountSats: bigint }) {
    this.description = params.description;
    this.amountSats = params.amountSats;
  }
}

// Mock ReceivePaymentMethod
export class ReceivePaymentMethod {
  static Bolt11Invoice = Bolt11Invoice;
  paymentMethod: unknown;

  constructor(params: { description: string; amountSats: bigint }) {
    this.paymentMethod = new Bolt11Invoice(params);
  }
}

// Mock SendPaymentMethod
export class SendPaymentMethod {
  static Bolt11Invoice = Bolt11Invoice;
  static BitcoinAddress = class {
    constructor(public address: string) {}
  };

  constructor(public type: string, public data?: unknown) {}
}

export class SendPaymentOptions {
  static Bolt11Invoice = class {
    constructor(public params: { preferSpark: boolean; completionTimeoutSecs: number }) {}
  };
  static BitcoinAddress = class {
    constructor(public params: { confirmationSpeed: OnchainConfirmationSpeed }) {}
  };
}

export class Seed {
  static Entropy = class {
    constructor(public entropy: ArrayBuffer) {}
  };
}

export function defaultConfig(network: Network): { apiKey?: string; preferSparkOverLightning?: boolean } {
  return {
    apiKey: 'demo_api_key',
    preferSparkOverLightning: false,
  };
}

export async function connect(params: {
  config: { apiKey?: string; preferSparkOverLightning?: boolean };
  seed: unknown;
  storageDir: string;
}): Promise<BreezSdkInterface> {
  console.log('[MOCK] Breez SDK connected');
  return {
    getInfo: async () => ({
      balanceSats: BigInt(500000),
      alias: 'MockBreezWallet',
    }),
    receivePayment: async () => ({
      paymentRequest: 'lnbc500n1p mock_invoice_for_demo',
    }),
    getPayment: async () => ({
      payment: { id: 'demo_payment_' + Math.random().toString(36).slice(2, 10) },
    }),
    prepareSendPayment: async () => ({
      paymentMethod: SendPaymentMethod.Bolt11Invoice,
    }),
    sendPayment: async () => ({
      payment: { id: 'demo_payment_' + Math.random().toString(36).slice(2, 10) },
    }),
    addEventListener: () => 'demo_listener_id',
    removeEventListener: () => {},
  };
}

// ============================================================================
// MOCK FOR Moonbeam Connect / NIP-46
// ============================================================================

export function createMoonbeamConnectResponse(
  publicKey: string,
  event: unknown,
  result: string
): { content: string } {
  return {
    content: JSON.stringify({ id: 'demo_id', result }),
  };
}

export function createMoonbeamConnectErrorResponse(
  publicKey: string,
  event: unknown,
  error: string
): { content: string } {
  return {
    content: JSON.stringify({ id: 'demo_id', error }),
  };
}

// Mock Logger Types and Functions
export enum LogLevel {
  Debug = 'debug',
  Info = 'info',
  Warn = 'warn',
  Error = 'error',
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export type LogCallback = (entry: LogEntry) => void;

export function parseBolt11(_invoice: string): { amountMsat: bigint } {
  return { amountMsat: BigInt(1000000) };
}

export function initLogger(callback: LogCallback): void {
  console.log('[MOCK] Logger initialized');
  // Mock implementation - just log to console
  const originalLog = console.log;
  console.log = (...args) => {
    originalLog(...args);
    callback({
      level: LogLevel.Info,
      message: args.join(' '),
      timestamp: Date.now(),
    });
  };
}

// Mock parseKeyHandshakeUrl function
export function parseKeyHandshakeUrl(url: string): KeyHandshakeUrl {
  // Mock implementation
  return {
    url,
    relays: ['wss://relay.example.com'],
  };
}

// Mock parseCashuToken function
export async function parseCashuToken(token: string): Promise<TokenInfo> {
  // Mock implementation
  return {
    token,
    amount: BigInt(1000),
    mintUrl: 'https://mint.example.com',
    unit: 'sat',
  };
}


// ============================================================================
// MOCK FOR PortalDb (MoonbeamStoreService)
// ============================================================================

export interface PortalDbInterface {
  store(key: string, value: string): Promise<void>;
  read(key: string): Promise<string>;
}

export class PortalDb implements PortalDbInterface {
  private data: Map<string, string> = new Map();

  private constructor() {}

  static async create(keypair: KeypairInterface, relays: string[]): Promise<PortalDb> {
    console.log('[MOCK] PortalDb.create called with relays:', relays);
    return new PortalDb();
  }

  async store(key: string, value: string): Promise<void> {
    console.log('[MOCK] PortalDb.store:', key);
    this.data.set(key, value);
  }

  async read(key: string): Promise<string> {
    console.log('[MOCK] PortalDb.read:', key);
    return this.data.get(key) || '';
  }
}

// ============================================================================
// MOCK FOR Nwc (Moonbeam Wallet Connect)
// ============================================================================

export interface GetInfoResponse {
  alias?: string;
  color?: string;
  pubkey: string;
  network?: string;
  balance?: number;
  max_receivable?: number;
  max_sendable?: number;
  methods?: string[];
}

export class Nwc {
  private walletUrl: string;
  private relayListener: RelayStatusListener;

  constructor(walletUrl: string, relayListener: RelayStatusListener) {
    console.log('[MOCK] Nwc constructor called');
    this.walletUrl = walletUrl;
    this.relayListener = relayListener;
  }

  async getInfo(): Promise<GetInfoResponse> {
    console.log('[MOCK] Nwc.get_info called');
    return {
      pubkey: 'demo_pubkey_12345',
      alias: 'Demo Wallet',
      network: 'testnet',
      balance: 1000000,
      max_receivable: 1000000,
      max_sendable: 1000000,
      methods: ['pay_invoice', 'get_balance', 'get_info'],
    };
  }

  async getBalance(): Promise<bigint> {
    console.log('[MOCK] Nwc.get_balance called');
    return BigInt(1000000);
  }

  async payInvoice(invoice: string): Promise<{ preimage: string }> {
    console.log('[MOCK] Nwc.pay_invoice called:', invoice);
    return { preimage: 'demo_preimage_' + Date.now() };
  }

  async makeInvoice(params: {
    amount: bigint;
    description?: string;
    descriptionHash?: string;
    expiry?: number;
  }): Promise<{ invoice: string }> {
    console.log('[MOCK] Nwc.make_invoice called:', params);
    return { invoice: 'lnbc100n1p...' + Date.now() };
  }

  async lookupInvoice(invoice: string): Promise<{ paymentHash: string; preimage: string; expiresAt: number; settledAt: number } | null> {
    console.log('[MOCK] Nwc.lookup_invoice called:', invoice);
    return {
      paymentHash: 'demo_hash',
      preimage: 'demo_preimage',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      settledAt: Math.floor(Date.now() / 1000),
    };
  }

  async reconnectRelay(url: string): Promise<void> {
    console.log('[MOCK] Nwc.reconnect_relay called:', url);
  }

  async close(): Promise<void> {
    console.log('[MOCK] Nwc.close called');
  }
}

// ============================================================================
// HELPER EXPORTS
// ============================================================================

export const getMarketApiClass = () => ({
  getRate: async () => ({
    price: 3000, // fake BTC price in USD
  }),
});

export const BreezSDK = {
  sendPayment: async () => ({ success: true, paymentId: 'demo_payment_' + Date.now() }),
  receivePayment: async () => ({
    invoice: 'demo_invoice_' + Date.now(),
    paymentRequest: 'lnbc500n1p mock_invoice_for_demo',
  }),
};

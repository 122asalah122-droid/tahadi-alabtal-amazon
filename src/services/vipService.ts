export type VipFeatureType = 'mic' | 'camera' | 'call';

export interface VipModalRequest {
  isOpen: boolean;
  feature: VipFeatureType;
}

export interface VipStateSnapshot {
  isVIP: boolean;
  activatedVia: 'subscription' | 'code' | null;
  activatedAt: number | null;
  modal: VipModalRequest;
}

type VipListener = (snapshot: VipStateSnapshot) => void;

const VIP_STORAGE_KEY = 'isVIP';
const VIP_META_KEY = 'champions_vip_meta_v1';

// Valid Amazon Appstore VIP activation codes (case-insensitive, hyphens/spaces ignored)
const KNOWN_VIP_CODES = new Set([
  'VIP2025',
  'VIP2026',
  'AMAZONVIP',
  'CHAMPIONVIP',
  'CHAMPIONS',
  'VIP100',
  'VIPPRO',
  'HEROESVIP',
]);

class VipSubscriptionService {
  private vipActive = false;
  private activatedVia: 'subscription' | 'code' | null = null;
  private activatedAt: number | null = null;
  private modal: VipModalRequest = { isOpen: false, feature: 'mic' };
  private pendingUnlockCallback: (() => void) | null = null;
  private listeners = new Set<VipListener>();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(VIP_STORAGE_KEY);
      this.vipActive = raw === 'true';
      const metaRaw = localStorage.getItem(VIP_META_KEY);
      if (metaRaw) {
        const parsed = JSON.parse(metaRaw);
        if (parsed && typeof parsed === 'object') {
          this.activatedVia = parsed.activatedVia || null;
          this.activatedAt = typeof parsed.activatedAt === 'number' ? parsed.activatedAt : null;
        }
      }
    } catch {
      this.vipActive = false;
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(VIP_STORAGE_KEY, this.vipActive ? 'true' : 'false');
      localStorage.setItem(
        VIP_META_KEY,
        JSON.stringify({
          activatedVia: this.activatedVia,
          activatedAt: this.activatedAt,
        })
      );
    } catch {}
  }

  private notify(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public getSnapshot(): VipStateSnapshot {
    return {
      isVIP: this.vipActive,
      activatedVia: this.activatedVia,
      activatedAt: this.activatedAt,
      modal: { ...this.modal },
    };
  }

  public isVIP(): boolean {
    return this.vipActive;
  }

  public subscribe(listener: VipListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Checks if user has VIP access.
   * - If VIP: executes onAllowed immediately (zero ads, zero timer).
   * - If NOT VIP: opens the VIP Subscription Modal ("ميزة حصرية للمشتركين 👑")
   *   and remembers onAllowed to trigger immediately once VIP is activated.
   */
  public requireVipOrOpenModal(feature: VipFeatureType, onAllowed?: () => void): boolean {
    if (this.vipActive) {
      if (onAllowed) onAllowed();
      return true;
    }
    this.pendingUnlockCallback = onAllowed || null;
    this.modal = { isOpen: true, feature };
    this.notify();
    return false;
  }

  public openVipModal(feature: VipFeatureType = 'mic', onUnlocked?: () => void): void {
    this.pendingUnlockCallback = onUnlocked || null;
    this.modal = { isOpen: true, feature };
    this.notify();
  }

  public closeVipModal(): void {
    this.modal = { ...this.modal, isOpen: false };
    this.pendingUnlockCallback = null;
    this.notify();
  }

  public validateActivationCode(rawCode: string): boolean {
    const normalized = rawCode.trim().toUpperCase().replace(/[\s\-_]+/g, '');
    if (!normalized) return false;
    if (KNOWN_VIP_CODES.has(normalized)) return true;
    // Also accept formatted Amazon VIP voucher codes starting with VIP or AMZ followed by >= 3 chars
    return /^(VIP|AMZ)[A-Z0-9]{3,}$/.test(normalized);
  }

  public activateSubscription(): void {
    this.vipActive = true;
    this.activatedVia = 'subscription';
    this.activatedAt = Date.now();
    this.saveToStorage();
    const cb = this.pendingUnlockCallback;
    this.pendingUnlockCallback = null;
    this.modal = { ...this.modal, isOpen: false };
    this.notify();
    if (cb) {
      setTimeout(() => cb(), 60);
    }
  }

  public activateWithCode(rawCode: string): { ok: boolean; errorAr?: string; errorEn?: string } {
    if (!this.validateActivationCode(rawCode)) {
      return {
        ok: false,
        errorAr: 'كود التفعيل غير صالح. جرّب كود مثل: VIP2025 أو AMAZONVIP',
        errorEn: 'Invalid activation code. Try a valid code like: VIP2025 or AMAZONVIP',
      };
    }
    this.vipActive = true;
    this.activatedVia = 'code';
    this.activatedAt = Date.now();
    this.saveToStorage();
    const cb = this.pendingUnlockCallback;
    this.pendingUnlockCallback = null;
    this.modal = { ...this.modal, isOpen: false };
    this.notify();
    if (cb) {
      setTimeout(() => cb(), 60);
    }
    return { ok: true };
  }

  public resetVipForTesting(): void {
    this.vipActive = false;
    this.activatedVia = null;
    this.activatedAt = null;
    try {
      localStorage.removeItem(VIP_STORAGE_KEY);
      localStorage.removeItem(VIP_META_KEY);
    } catch {}
    this.notify();
  }
}

export const vipService = new VipSubscriptionService();

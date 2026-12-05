import { vipService } from './vipService';

export interface RtcCallSnapshot {
  inCall: boolean;
  callMode: 'audio' | 'video';
  roomId: string;
  micEnabled: boolean;
  cameraEnabled: boolean;
  matchMicActive: boolean;
  localStream: MediaStream | null;
  callSeconds: number;
  error: string | null;
}

type RtcListener = (snap: RtcCallSnapshot) => void;

export function generatePrivateRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function normalizePrivateRoomCode(input: string): string {
  return (input || '').replace(/[^0-9]/g, '').slice(0, 4);
}

class RtcCallManager {
  private snapshot: RtcCallSnapshot = {
    inCall: false,
    callMode: 'audio',
    roomId: '',
    micEnabled: false,
    cameraEnabled: false,
    matchMicActive: false,
    localStream: null,
    callSeconds: 0,
    error: null,
  };
  private profileName = 'المتسابق الذهبي';
  private profileAvatar = '👑';
  private listeners = new Set<RtcListener>();
  private durationTimer: ReturnType<typeof setInterval> | null = null;

  public setProfile(name: string, avatar: string): void {
    this.profileName = name;
    this.profileAvatar = avatar;
  }

  public getProfile(): { name: string; avatar: string } {
    return { name: this.profileName, avatar: this.profileAvatar };
  }

  public getSnapshot(): RtcCallSnapshot {
    return { ...this.snapshot };
  }

  private notify(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(listener: RtcListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private startCallDurationCounter(): void {
    if (this.durationTimer) clearInterval(this.durationTimer);
    this.snapshot.callSeconds = 0;
    this.durationTimer = setInterval(() => {
      if (!this.snapshot.inCall) {
        if (this.durationTimer) clearInterval(this.durationTimer);
        this.durationTimer = null;
        return;
      }
      this.snapshot.callSeconds += 1;
      this.notify();
    }, 1000);
  }

  private stopStream(): void {
    if (this.snapshot.localStream) {
      this.snapshot.localStream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      this.snapshot.localStream = null;
    }
  }

  /**
   * Starts a live audio or video call.
   * Strictly gated by VIP subscription (no ads, no countdown timer).
   */
  public async startCall(roomId: string, mode: 'audio' | 'video'): Promise<boolean> {
    if (!vipService.isVIP()) {
      vipService.openVipModal(mode === 'video' ? 'camera' : 'call', () => {
        void this.startCall(roomId, mode);
      });
      return false;
    }

    this.snapshot.error = null;
    try {
      this.stopStream();
      let stream: MediaStream | null = null;
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'video',
        });
      }
      this.snapshot.localStream = stream;
      this.snapshot.inCall = true;
      this.snapshot.callMode = mode;
      this.snapshot.roomId = roomId || generatePrivateRoomCode();
      this.snapshot.micEnabled = true;
      this.snapshot.cameraEnabled = mode === 'video';
      this.startCallDurationCounter();
      this.notify();
      return true;
    } catch {
      this.snapshot.error = 'تعذّر الوصول إلى الميكروفون أو الكاميرا. يرجى التأكد من الأذونات في جهازك.';
      this.notify();
      return false;
    }
  }

  /**
   * Toggles microphone (works in match toolbar, call dock, or active call).
   * Non-VIP users are immediately shown the VIP modal.
   * VIP users toggle freely with zero ads and zero countdown timer.
   */
  public async toggleMic(roomId?: string): Promise<boolean> {
    if (!vipService.isVIP()) {
      vipService.openVipModal('mic', () => {
        void this.toggleMic(roomId);
      });
      return false;
    }

    this.snapshot.error = null;

    if (this.snapshot.inCall) {
      const next = !this.snapshot.micEnabled;
      if (this.snapshot.localStream) {
        this.snapshot.localStream.getAudioTracks().forEach((t) => {
          t.enabled = next;
        });
      }
      this.snapshot.micEnabled = next;
      this.notify();
      return next;
    }

    // Standalone match mic toggle
    if (this.snapshot.matchMicActive) {
      this.stopMatchMic();
      return false;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        this.stopStream();
        this.snapshot.localStream = stream;
      }
      this.snapshot.matchMicActive = true;
      this.snapshot.micEnabled = true;
      if (roomId) this.snapshot.roomId = roomId;
      this.notify();
      return true;
    } catch {
      this.snapshot.error = 'تعذّر فتح الميكروفون. يرجى منح الإذن من إعدادات المتصفح.';
      this.notify();
      return false;
    }
  }

  /**
   * Toggles camera freely for VIP users (unlimited, no ads, no timer).
   * Non-VIP users are shown the VIP modal.
   */
  public async toggleCamera(roomId?: string): Promise<boolean> {
    if (!vipService.isVIP()) {
      vipService.openVipModal('camera', () => {
        void this.toggleCamera(roomId);
      });
      return false;
    }

    this.snapshot.error = null;

    if (!this.snapshot.inCall) {
      return this.startCall(roomId || this.snapshot.roomId || generatePrivateRoomCode(), 'video');
    }

    const next = !this.snapshot.cameraEnabled;
    if (next) {
      try {
        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
          const videoStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          const newTrack = videoStream.getVideoTracks()[0];
          if (newTrack) {
            if (!this.snapshot.localStream) {
              this.snapshot.localStream = new MediaStream();
            }
            this.snapshot.localStream.getVideoTracks().forEach((t) => {
              t.stop();
              this.snapshot.localStream?.removeTrack(t);
            });
            this.snapshot.localStream.addTrack(newTrack);
          }
        }
        this.snapshot.cameraEnabled = true;
        this.snapshot.callMode = 'video';
        this.notify();
        return true;
      } catch {
        this.snapshot.error = 'تعذّر تشغيل الكاميرا. يرجى منح الإذن من إعدادات المتصفح.';
        this.notify();
        return false;
      }
    } else {
      if (this.snapshot.localStream) {
        this.snapshot.localStream.getVideoTracks().forEach((t) => {
          t.enabled = false;
          t.stop();
          this.snapshot.localStream?.removeTrack(t);
        });
      }
      this.snapshot.cameraEnabled = false;
      this.notify();
      return false;
    }
  }

  public stopMatchMic(): void {
    if (!this.snapshot.inCall) {
      this.stopStream();
    }
    this.snapshot.matchMicActive = false;
    if (!this.snapshot.inCall) {
      this.snapshot.micEnabled = false;
    }
    this.notify();
  }

  public hangup(): void {
    if (this.durationTimer) {
      clearInterval(this.durationTimer);
      this.durationTimer = null;
    }
    this.stopStream();
    this.snapshot.inCall = false;
    this.snapshot.micEnabled = false;
    this.snapshot.cameraEnabled = false;
    this.snapshot.matchMicActive = false;
    this.snapshot.callSeconds = 0;
    this.snapshot.error = null;
    this.notify();
  }
}

export const rtcCallManager = new RtcCallManager();

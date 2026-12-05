import { API_BASE } from './api';

class TelemetryTracker {
  private visitorId: string = '';
  private sessionId: string = '';
  private isNewSession: boolean = false;
  private heartbeatTimer: any = null;
  private currentPath: string = '/';
  private sessionStartTime: number = Date.now();
  private lastHeartbeatTime: number = Date.now();

  constructor() {
    if (typeof window !== 'undefined') {
      this.initIdentity();
      this.initListeners();
    }
  }

  private initIdentity() {
    try {
      // 1. Persistent Visitor ID (localStorage)
      let vid = localStorage.getItem('datalens_visitor_id');
      if (!vid) {
        vid = 'vid_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
        localStorage.setItem('datalens_visitor_id', vid);
      }
      this.visitorId = vid;

      // 2. Session ID (sessionStorage)
      let sid = sessionStorage.getItem('datalens_session_id');
      if (!sid) {
        sid = 'sid_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
        sessionStorage.setItem('datalens_session_id', sid);
        this.isNewSession = true;
      }
      this.sessionId = sid;
    } catch {
      this.visitorId = 'vid_fallback_' + Date.now();
      this.sessionId = 'sid_fallback_' + Date.now();
    }
  }

  private getDeviceDetails() {
    if (typeof navigator === 'undefined') {
      return { deviceType: 'Desktop', browser: 'Chrome', os: 'macOS' };
    }
    const ua = navigator.userAgent;
    let deviceType = 'Desktop';
    if (/Mobile|Android|iP(hone|od)/i.test(ua)) {
      deviceType = 'Mobile';
    } else if (/iPad|Tablet/i.test(ua)) {
      deviceType = 'Tablet';
    }

    let browser = 'Chrome';
    if (/Firefox/i.test(ua)) browser = 'Firefox';
    else if (/Edge|Edg/i.test(ua)) browser = 'Edge';
    else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';

    let os = 'macOS';
    if (/Win/i.test(ua)) os = 'Windows';
    else if (/Linux/i.test(ua)) os = 'Linux';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Android/i.test(ua)) os = 'Android';

    return { deviceType, browser, os };
  }

  private initListeners() {
    // Periodic heartbeat every 25 seconds while active
    this.heartbeatTimer = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        this.sendHeartbeat(25);
      }
    }, 25000);

    // Track on visibility change & beforeunload
    window.addEventListener('beforeunload', () => {
      const elapsed = Math.round((Date.now() - this.lastHeartbeatTime) / 1000);
      if (elapsed > 2) {
        this.sendBeaconHeartbeat(elapsed);
      }
    });
  }

  public trackPageView(path: string) {
    this.currentPath = path;
    const { deviceType, browser, os } = this.getDeviceDetails();

    const payload = {
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      event_type: 'page_view',
      path,
      device_type: deviceType,
      browser,
      os,
      is_new_session: this.isNewSession,
    };

    this.isNewSession = false; // only true for the very first event

    fetch(`${API_BASE}/telemetry/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  public trackUpload(fileName: string, fileType: string, fileSize: number = 0, rowCount: number = 0) {
    const payload = {
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      event_type: 'file_upload',
      path: this.currentPath,
      file_name: fileName,
      file_type: fileType,
      file_size_bytes: fileSize,
      row_count: rowCount,
    };

    fetch(`${API_BASE}/telemetry/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  public trackAIQuery() {
    const payload = {
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      event_type: 'ai_query',
      path: this.currentPath,
    };

    fetch(`${API_BASE}/telemetry/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  public trackReportDownload(fileName?: string) {
    const payload = {
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      event_type: 'report_download',
      path: this.currentPath,
      file_name: fileName,
    };

    fetch(`${API_BASE}/telemetry/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  public sendHeartbeat(seconds: number = 25) {
    this.lastHeartbeatTime = Date.now();
    const payload = {
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      active_seconds: seconds,
      path: this.currentPath,
    };

    fetch(`${API_BASE}/telemetry/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  private sendBeaconHeartbeat(seconds: number) {
    const payload = JSON.stringify({
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      active_seconds: seconds,
      path: this.currentPath,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(`${API_BASE}/telemetry/heartbeat`, blob);
    } else {
      fetch(`${API_BASE}/telemetry/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }
}

export const telemetry = new TelemetryTracker();

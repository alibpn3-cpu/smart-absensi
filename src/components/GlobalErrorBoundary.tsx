import React from 'react';
import { supabase } from '@/integrations/supabase/client';

interface State { error: Error | null; repairing: boolean; }

// Catches any crash while a screen is drawn, so the user sees a recovery screen
// instead of a blank white page. Recovery never touches login data (localStorage).
class GlobalErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null, repairing: false };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    (window as Window & { __dpMarkReady?: () => void }).__dpMarkReady?.();
    console.error('App crash:', error, info?.componentStack);
    // Best effort: record the crash so admins can see the cause in Debug Logs.
    try {
      let uid: string | null = null;
      let name: string | null = null;
      try {
        const s = JSON.parse(localStorage.getItem('userSession') || 'null');
        uid = s?.uid || null;
        name = s?.name || null;
      } catch { /* corrupt session */ }
      supabase.from('debug_logs').insert({
        device_id: localStorage.getItem('debug_device_id') || localStorage.getItem('attendance_device_id'),
        user_agent: navigator.userAgent,
        screen_width: window.innerWidth,
        screen_height: window.innerHeight,
        platform: navigator.platform,
        staff_uid: uid,
        staff_name: name,
        issue_type: 'app_crash',
        error_message: String(error?.message || error).slice(0, 1000),
        error_stack: `${error?.stack || ''}\n${info?.componentStack || ''}`.slice(0, 6000),
        user_notes: `Halaman: ${window.location.pathname} · online: ${navigator.onLine}`,
      } as any).then(() => undefined, () => undefined);
    } catch { /* never let logging break the recovery screen */ }
  }

  repair = async () => {
    if (navigator.onLine === false) return;
    this.setState({ repairing: true });
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch { /* reload anyway */ }
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-background text-foreground">
        <h1 className="text-lg font-semibold">Terjadi kendala saat memuat halaman</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Data login Anda tetap aman. Coba muat ulang. Jika masih muncul, tekan "Perbaiki &amp; Muat Ulang".
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          <button type="button" onClick={() => window.location.reload()} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium">
            Muat Ulang
          </button>
          <button type="button" onClick={this.repair} disabled={this.state.repairing} className="px-4 py-2 rounded-md border border-border text-sm font-medium disabled:opacity-50">
            {this.state.repairing ? 'Memperbaiki…' : 'Perbaiki & Muat Ulang'}
          </button>
        </div>
        <p className="text-xs text-muted-foreground max-w-sm break-words">{String(this.state.error.message || '').slice(0, 200)}</p>
      </div>
    );
  }
}

export default GlobalErrorBoundary;

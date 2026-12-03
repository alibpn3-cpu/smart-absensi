// Daily reminder to Site Admins about clock in/out correction requests that have
// been waiting for more than 24 hours. Channels: in-app + push, email (SMTP) and
// WhatsApp (best effort). Called by pg_cron; safe to call again: an admin who was
// reminded in the last 20 hours is skipped.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import nodemailer from 'npm:nodemailer@6.9.10';
import { z } from 'npm:zod@3';

const APP_URL = 'https://absensi.petrolog.my.id';
const OVERDUE_HOURS = 24;
const RESEND_GUARD_HOURS = 20;
const NOTIF_TYPE = 'correction_reminder';

const BodySchema = z.object({ dry_run: z.boolean().optional() });

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    let raw: unknown = {};
    if (req.method === 'POST') { try { raw = await req.json(); } catch { raw = {}; } }
    const parsed = BodySchema.safeParse(raw ?? {});
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const dryRun = parsed.data.dry_run === true;

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const now = Date.now();
    const cutoff = new Date(now - OVERDUE_HOURS * 3600_000).toISOString();

    const { data: pending, error } = await supabase
      .from('attendance_correction_requests')
      .select('id, staff_uid, staff_name, work_area, request_date, request_kind, created_at')
      .eq('status', 'pending')
      .lt('created_at', cutoff)
      .order('created_at', { ascending: true })
      .limit(1000);
    if (error) throw new Error(error.message);
    if (!pending || pending.length === 0) return json({ success: true, overdue: 0 });

    const byArea: Record<string, typeof pending> = {};
    for (const r of pending) {
      const k = r.work_area || '';
      (byArea[k] = byArea[k] || []).push(r);
    }
    const areas = Object.keys(byArea).filter(Boolean);

    const { data: adminRows, error: aErr } = areas.length
      ? await supabase.from('staff_users').select('uid, name, email, phone_number, work_area')
          .eq('is_site_admin', true).eq('is_active', true).in('work_area', areas)
      : { data: [], error: null };
    if (aErr) throw new Error(aErr.message);
    const admins = adminRows || [];

    // Skip admins already reminded recently (also stops repeat calls from spamming).
    let recentUids = new Set<string>();
    if (admins.length) {
      const { data: recent } = await supabase.from('notifications').select('staff_uid')
        .eq('type', NOTIF_TYPE)
        .gte('created_at', new Date(now - RESEND_GUARD_HOURS * 3600_000).toISOString())
        .in('staff_uid', admins.map((a) => a.uid));
      recentUids = new Set((recent || []).map((n) => n.staff_uid));
    }
    const targets = admins.filter((a) => !recentUids.has(a.uid));
    const areasWithAdmin = new Set(admins.map((a) => a.work_area));
    const summary = {
      success: true,
      dry_run: dryRun,
      overdue: pending.length,
      areas: areas.length,
      areas_without_site_admin: areas.filter((a) => !areasWithAdmin.has(a)).length + (byArea[''] ? 1 : 0),
      admins_to_remind: targets.length,
      admins_skipped_recent: admins.length - targets.length,
      with_email: targets.filter((a) => a.email).length,
      with_phone: targets.filter((a) => a.phone_number).length,
      in_app: 0, emailed: 0, email_failed: 0, whatsapp_sent: 0, whatsapp_failed: 0,
    };
    if (dryRun || targets.length === 0) return json(summary);

    const titleFor = (n: number) => `${n} pengajuan koreksi menunggu lebih dari 1 hari`;
    const daysOf = (iso: string) => Math.max(1, Math.floor((now - new Date(iso).getTime()) / 86400_000));

    // 1) In-app notification + push (send-push-notification also stores the bell entry).
    for (const area of areas) {
      const uids = targets.filter((a) => a.work_area === area).map((a) => a.uid);
      if (!uids.length) continue;
      const n = byArea[area].length;
      try {
        const { error: pErr } = await supabase.functions.invoke('send-push-notification', {
          body: {
            staff_uids: uids,
            title: titleFor(n),
            body: `Ada ${n} pengajuan koreksi clock in/out di ${area} yang belum diproses. Buka menu Koreksi untuk menyetujui, menolak, atau menutupnya.`,
            type: NOTIF_TYPE,
            link: '/dashboard',
            tag: `correction-reminder-${area}`,
          },
        });
        if (pErr) throw pErr;
        summary.in_app += uids.length;
      } catch (e) {
        console.warn(`in-app/push failed for ${area}:`, (e as Error).message);
        // Fall back to storing the bell entry directly so the resend guard still works.
        const { error: nErr } = await supabase.from('notifications').insert(uids.map((uid) => ({
          staff_uid: uid, type: NOTIF_TYPE, title: titleFor(n),
          body: `Ada ${n} pengajuan koreksi clock in/out di ${area} yang belum diproses.`, link: '/dashboard',
        })));
        if (!nErr) summary.in_app += uids.length;
      }
    }

    // 2) Email
    const SMTP_HOST = Deno.env.get('SMTP_HOST');
    const SMTP_USER = Deno.env.get('SMTP_USER');
    const SMTP_PASSWORD = Deno.env.get('SMTP_PASSWORD');
    if (SMTP_HOST && SMTP_USER && SMTP_PASSWORD) {
      const port = parseInt(Deno.env.get('SMTP_PORT') || '587');
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST, port, secure: port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
        tls: { rejectUnauthorized: false },
      });
      const from = `"Digital Presensi" <${Deno.env.get('SMTP_FROM_EMAIL') || SMTP_USER}>`;
      for (const a of targets.filter((t) => t.email)) {
        const list = byArea[a.work_area];
        const rows = list.slice(0, 50).map((r) => `
          <tr>
            <td style="padding:6px 8px;border-bottom:1px solid #eee;">${esc(r.staff_name)}<br><span style="color:#888;font-size:12px;">${esc(r.staff_uid)}</span></td>
            <td style="padding:6px 8px;border-bottom:1px solid #eee;">${esc(r.request_date)}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #eee;">${r.request_kind === 'missing' ? 'Susulan' : 'Koreksi'}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #eee;">${daysOf(r.created_at)} hari</td>
          </tr>`).join('');
        const html = `<!DOCTYPE html><html><body style="margin:0;padding:20px;font-family:Arial,sans-serif;background:#f4f4f7;color:#333;">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;">
            <tr><td style="background:#f59e0b;padding:20px;color:#fff;"><h1 style="margin:0;font-size:18px;">Pengajuan Koreksi Clock In/Out Menunggu</h1><p style="margin:6px 0 0;font-size:13px;">Digital Presensi · ${esc(a.work_area)}</p></td></tr>
            <tr><td style="padding:20px;font-size:14px;line-height:1.6;">
              <p>Halo <strong>${esc(a.name)}</strong>,</p>
              <p>Ada <strong>${list.length}</strong> pengajuan koreksi clock in/out yang sudah menunggu lebih dari 1 hari dan belum diproses.</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;border-collapse:collapse;">
                <tr style="background:#f8f9fa;text-align:left;"><th style="padding:6px 8px;">Karyawan</th><th style="padding:6px 8px;">Tanggal</th><th style="padding:6px 8px;">Jenis</th><th style="padding:6px 8px;">Menunggu</th></tr>
                ${rows}
              </table>
              ${list.length > 50 ? `<p style="font-size:12px;color:#888;">Dan ${list.length - 50} pengajuan lainnya.</p>` : ''}
              <p style="text-align:center;margin:24px 0 8px;"><a href="${APP_URL}/dashboard" style="background:#f59e0b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">Buka Menu Koreksi</a></p>
            </td></tr>
            <tr><td style="padding:14px;text-align:center;border-top:1px solid #e0e0e0;font-size:11px;color:#999;">Email otomatis dari Digital Presensi</td></tr>
          </table></body></html>`;
        try {
          await transporter.sendMail({ from, to: a.email, subject: `[Digital Presensi] ${titleFor(list.length)} — ${a.work_area}`, html });
          summary.emailed++;
        } catch (e) {
          summary.email_failed++;
          console.warn(`email failed for ${a.uid}:`, (e as Error).message);
        }
      }
    } else {
      console.warn('SMTP not configured — email reminders skipped');
    }

    // 3) WhatsApp (best effort; Meta only delivers free text inside its 24-hour chat window)
    const META_TOKEN = Deno.env.get('META_TOKEN');
    const META_PHONE_ID = Deno.env.get('META_PHONE_ID');
    if (META_TOKEN && META_PHONE_ID) {
      const waTargets = targets.filter((t) => t.phone_number).slice(0, 20);
      for (let i = 0; i < waTargets.length; i++) {
        const a = waTargets[i];
        let phone = String(a.phone_number).replace(/[\s\-\+]/g, '');
        if (phone.startsWith('0')) phone = '62' + phone.substring(1);
        const n = byArea[a.work_area].length;
        const message = `🔔 *Pengajuan Koreksi Clock In/Out Menunggu*\n\nHalo ${a.name},\n\nAda *${n}* pengajuan koreksi di ${a.work_area} yang sudah menunggu lebih dari 1 hari.\n\nSilakan proses di menu Koreksi:\n${APP_URL}/dashboard\n\n_Pesan otomatis dari Digital Presensi_`;
        try {
          const resp = await fetch(`https://graph.facebook.com/v21.0/${META_PHONE_ID}/messages`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${META_TOKEN}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ messaging_product: 'whatsapp', to: phone, type: 'text', text: { body: message } }),
          });
          const result = await resp.json();
          if (result.messages && result.messages.length > 0) summary.whatsapp_sent++;
          else { summary.whatsapp_failed++; console.warn(`whatsapp rejected for ${a.uid}:`, JSON.stringify(result.error || result)); }
        } catch (e) {
          summary.whatsapp_failed++;
          console.warn(`whatsapp error for ${a.uid}:`, (e as Error).message);
        }
        if (i < waTargets.length - 1) await new Promise((r) => setTimeout(r, 3000));
      }
    }

    console.log('remind-pending-corrections summary:', JSON.stringify(summary));
    return json(summary);
  } catch (e) {
    console.error('remind-pending-corrections error:', e);
    return json({ success: false, error: (e as Error).message }, 500);
  }
});

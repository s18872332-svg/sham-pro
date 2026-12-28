package pro.sham.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.ContentObserver;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.KeyEvent;

/**
 * سكوت الأذان عند الطلب — يُلفّ حول تشغيل الأذان نفسه.
 *
 *   AdhanStopGuard guard = new AdhanStopGuard(this, () -> stopAdhan("user"));
 *   guard.start();     // أول ما يبلّش الأذان
 *   guard.stop();      // بأي إيقاف عادي (خلص، أو المستخدم سكّته)
 *
 * بيغطي:
 *   ١. زر الصوت (تعلية/خفض) والشاشة مطفية — ContentObserver على مستوى الرنين.
 *   ٢. زر الصوت والتطبيق قدام — handleKeyEvent() من الـActivity.
 *   ٣. زر البور: SCREEN_ON بس، وفقط إذا الأذان كان بلّش والشاشة مطفية.
 *   ٤. لوحة الإشعارات والتطبيق قدام — onWindowFocusChanged() من الـActivity.
 *
 * ما بيقطع الأذان العادي: الشاشة إللي بتطفي لحالها بالمهلة ما بتبعتها SCREEN_ON، فالأذان بيكمل.
 *
 * لازم بالمانيفست: <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS"/>
 * (إذن عادي، ما بيسأل المستخدم — بس لازم يكون مكتوب).
 */
public final class AdhanStopGuard {

    private final Context ctx;
    private final Runnable onStop;
    private final Handler main = new Handler(Looper.getMainLooper());

    private boolean running;
    private boolean startedScreenOff;
    private boolean loweredRing;        /* نحن نزّلنا مستوى الرنين درجة عشان يبقى في مجال لضغطة */
    private int ringOriginal = -1;
    private ContentObserver volObserver;
    private BroadcastReceiver screenReceiver;

    public AdhanStopGuard(Context ctx, Runnable onStop) {
        this.ctx = ctx.getApplicationContext();
        this.onStop = onStop;
    }

    public boolean isRunning() { return running; }

    /* ---------------- تشغيل / إيقاف ---------------- */

    public void start() {
        if (running) return;
        running = true;

        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        startedScreenOff = pm != null && !pm.isInteractive();

        makeRingHeadroom();   /* قبل المراقبة، حتى تكون القيمة الأساسية هي بعد التنزيل */
        watchRingVolume();

        screenReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                if (Intent.ACTION_SCREEN_ON.equals(i.getAction()) && startedScreenOff) fire("screen-on");
            }
        };
        try { ctx.registerReceiver(screenReceiver, new IntentFilter(Intent.ACTION_SCREEN_ON)); }
        catch (Exception e) { screenReceiver = null; }
    }

    public void stop() {
        if (!running && volObserver == null && screenReceiver == null) return;
        running = false;
        unregisterAll();
        restoreRingVolume();
    }

    private void unregisterAll() {
        if (volObserver != null) {
            try { ctx.getContentResolver().unregisterContentObserver(volObserver); } catch (Exception e) { /* ignore */ }
            volObserver = null;
        }
        if (screenReceiver != null) {
            try { ctx.unregisterReceiver(screenReceiver); } catch (Exception e) { /* ignore */ }
            screenReceiver = null;
        }
    }

    /* ---------------- ١. مستوى الرنين ---------------- */

    private AudioManager am() { return (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE); }

    private int ring() { AudioManager a = am(); return a == null ? -1 : a.getStreamVolume(AudioManager.STREAM_RING); }

    /* إذا الصوت على الماكس، تعلية الصوت ما بتغيّر القيمة فما بيوصل أي نداء — مننزّل درجة وبنرجّعها بعدين */
    private void makeRingHeadroom() {
        AudioManager a = am();
        if (a == null) return;
        int cur = a.getStreamVolume(AudioManager.STREAM_RING);
        int max = a.getStreamMaxVolume(AudioManager.STREAM_RING);
        ringOriginal = cur;
        if (max > 0 && cur >= max) {
            try { a.setStreamVolume(AudioManager.STREAM_RING, max - 1, 0); loweredRing = true; }
            catch (Exception e) { loweredRing = false; }
        }
    }

    /* منرجّع القيمة الأصلية بس إذا ما حدا غيّرها من بعدنا — إذا المستخدم ظبط الصوت بنفسه منخليه */
    private void restoreRingVolume() {
        if (!loweredRing) return;
        loweredRing = false;
        AudioManager a = am();
        if (a == null || ringOriginal < 0) return;
        int max = a.getStreamMaxVolume(AudioManager.STREAM_RING);
        int cur = a.getStreamVolume(AudioManager.STREAM_RING);
        if (cur == max - 1) {
            try { a.setStreamVolume(AudioManager.STREAM_RING, ringOriginal, 0); } catch (Exception e) { /* ignore */ }
        }
    }

    private void watchRingVolume() {
        final int base = ring();
        volObserver = new ContentObserver(main) {
            @Override public void onChange(boolean selfChange) {
                if (!running) return;
                int now = ring();
                if (now >= 0 && now != base) fire("volume");
            }
        };
        try {
            ctx.getContentResolver().registerContentObserver(
                Settings.System.getUriFor(Settings.System.VOLUME_SETTINGS[AudioManager.STREAM_RING]), false, volObserver);
        } catch (Exception e) {
            /* الاسم القديم — بيمرق على كل الأجهزة */
            try {
                ctx.getContentResolver().registerContentObserver(
                    Settings.System.getUriFor("volume_ring"), false, volObserver);
            } catch (Exception e2) { volObserver = null; }
        }
    }

    /* ---------------- ٢ و٤. من الـActivity ---------------- */

    /** من Activity.dispatchKeyEvent — بيرجّع true إذا بلعنا الضغطة (الأذان انسكّت). */
    public boolean handleKeyEvent(KeyEvent e) {
        if (!running || e == null) return false;
        int k = e.getKeyCode();
        if (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN) {
            if (e.getAction() == KeyEvent.ACTION_DOWN) fire("volume-key");
            return true;
        }
        return false;
    }

    /** من Activity.onWindowFocusChanged — لوحة الإشعارات بتسحب التركيز. */
    public void onWindowFocusChanged(boolean hasFocus) {
        if (running && !hasFocus) fire("window-blur");
    }

    /* ---------------- الإيقاف ---------------- */

    private void fire(String why) {
        if (!running) return;
        running = false;
        unregisterAll();
        restoreRingVolume();
        try { if (onStop != null) onStop.run(); } catch (Throwable ignored) { /* ignore */ }
    }
}

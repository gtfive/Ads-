package com.missionsky.app;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.annotation.NonNull;
import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

public final class MainActivity extends Activity {
    private static final Uri START_URL = Uri.parse("https://adsbymissionagni.vercel.app/");
    private static final String CHROME_PACKAGE = "com.android.chrome";
    private static final int BRAND_NAVY = Color.rgb(7, 27, 52);

    private CustomTabsServiceConnection serviceConnection;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        serviceConnection = new CustomTabsServiceConnection() {
            @Override
            public void onCustomTabsServiceConnected(
                    @NonNull android.content.ComponentName name,
                    @NonNull CustomTabsClient client) {
                client.warmup(0L);
                CustomTabsSession session = client.newSession(new CustomTabsCallback());
                if (session == null) {
                    openCustomTabFallback();
                    return;
                }

                TrustedWebActivityIntentBuilder trustedActivity =
                        new TrustedWebActivityIntentBuilder(START_URL)
                                .setToolbarColor(BRAND_NAVY)
                                .setNavigationBarColor(BRAND_NAVY)
                                .setNavigationBarDividerColor(BRAND_NAVY);
                trustedActivity.build(session).launchTrustedWebActivity(MainActivity.this);
                finish();
            }

            @Override
            public void onServiceDisconnected(@NonNull android.content.ComponentName name) {
                openCustomTabFallback();
            }
        };

        boolean bound = CustomTabsClient.bindCustomTabsService(
                this, CHROME_PACKAGE, serviceConnection);
        if (!bound) {
            openCustomTabFallback();
        }
    }

    private void openCustomTabFallback() {
        if (isFinishing()) return;
        androidx.browser.customtabs.CustomTabsIntent customTabs =
                new androidx.browser.customtabs.CustomTabsIntent.Builder()
                        .setShowTitle(false)
                        .setToolbarColor(BRAND_NAVY)
                        .build();
        customTabs.launchUrl(this, START_URL);
        finish();
    }

    @Override
    protected void onDestroy() {
        if (serviceConnection != null) {
            try {
                unbindService(serviceConnection);
            } catch (IllegalArgumentException ignored) {
                // The service may not have connected before the activity closed.
            }
        }
        super.onDestroy();
    }
}

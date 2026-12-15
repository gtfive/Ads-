package com.missionsky.app;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabsIntent;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

public final class MainActivity extends Activity {
    private static final Uri START_URL = Uri.parse("https://adsbymissionagni.vercel.app/");
    private static final int BRAND_NAVY = Color.rgb(7, 27, 52);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        CustomTabsIntent customTabs = new CustomTabsIntent.Builder()
                .setShowTitle(false)
                .setToolbarColor(BRAND_NAVY)
                .build();

        TrustedWebActivityIntentBuilder trustedActivity =
                new TrustedWebActivityIntentBuilder(START_URL)
                        .setToolbarColor(BRAND_NAVY)
                        .setNavigationBarColor(BRAND_NAVY)
                        .setNavigationBarDividerColor(BRAND_NAVY);

        // Android opens Mission Sky in a verified Trusted Web Activity when
        // Digital Asset Links are configured. Until then, Chrome safely falls
        // back to a Custom Tab rather than pretending domain verification passed.
        trustedActivity.build(customTabs).launchTrustedWebActivity(this);
        finish();
    }
}

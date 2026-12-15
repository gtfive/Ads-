package com.missionsky.app;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabsIntent;

public final class MainActivity extends Activity {
    private static final Uri START_URL = Uri.parse("https://adsbymissionagni.vercel.app/");
    private static final int BRAND_NAVY = Color.rgb(7, 27, 52);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Use a standard Chrome Custom Tab for the first installable build.
        // Upgrade to a verified Trusted Web Activity after Digital Asset Links
        // and a CustomTabsSession are configured for the production domain.
        CustomTabsIntent customTabs = new CustomTabsIntent.Builder()
                .setShowTitle(false)
                .setToolbarColor(BRAND_NAVY)
                .build();
        customTabs.launchUrl(this, START_URL);
        finish();
    }
}

package in.greencorridor.exercise;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;

public class MainActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        WebView browser = new WebView(this);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(false);
        browser.setWebViewClient(new WebViewClient());
        browser.setWebChromeClient(new LocationClient(this));
        browser.setId(1);
        setContentView(browser);
        browser.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        WebView browser = (WebView) findViewById(1);
        if (browser.canGoBack()) browser.goBack();
        else super.onBackPressed();
    }
}

final class LocationClient extends WebChromeClient {
    private final Activity owner;
    LocationClient(Activity owner) { this.owner = owner; }
    @Override public void onGeolocationPermissionsShowPrompt(String origin, android.webkit.GeolocationPermissions.Callback callback) {
        boolean allow = false;
        if ("https://greencorridor-ai.vercel.app".equals(origin)) {
            if (owner.checkSelfPermission("android.permission.ACCESS_COARSE_LOCATION") == 0) allow = true;
            else owner.requestPermissions(new String[]{"android.permission.ACCESS_COARSE_LOCATION","android.permission.ACCESS_FINE_LOCATION"}, 1);
        }
        callback.invoke(origin, allow, false);
    }
}

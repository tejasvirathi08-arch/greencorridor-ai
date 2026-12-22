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
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(false);
        browser.setWebViewClient(new WebViewClient());
        browser.setWebChromeClient(new WebChromeClient());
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

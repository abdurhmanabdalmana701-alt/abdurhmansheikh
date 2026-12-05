// يضيف إلى تطبيق أندرويد جسر طباعة (AndroidPrint) لأن WebView لا يدعم window.print()
// ويتيح طباعة التقارير على A4 أفقي أو حفظها PDF من نافذة الطباعة في أندرويد.
const fs = require('fs');
const path = require('path');

const config = require('../capacitor.config.json');
const pkg = config.appId;
const javaDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'java', ...pkg.split('.'));

if (!fs.existsSync(path.join(__dirname, '..', 'android'))) {
  console.error('مجلد android غير موجود. شغّل أولاً: npx cap add android');
  process.exit(1);
}
fs.mkdirSync(javaDir, { recursive: true });

const mainActivity = `package ${pkg};

import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = getBridge().getWebView();
        webView.addJavascriptInterface(new PrintBridge(webView), "AndroidPrint");
    }

    public class PrintBridge {
        private final WebView webView;

        PrintBridge(WebView webView) {
            this.webView = webView;
        }

        @JavascriptInterface
        public void print(final String title) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    String jobName = (title == null || title.isEmpty()) ? "تقرير المقطورات" : title;
                    PrintManager printManager = (PrintManager) getSystemService(PRINT_SERVICE);
                    PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(jobName);
                    PrintAttributes attributes = new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape())
                            .build();
                    printManager.print(jobName, adapter, attributes);
                }
            });
        }
    }
}
`;

fs.writeFileSync(path.join(javaDir, 'MainActivity.java'), mainActivity, 'utf8');
console.log('[patch-android] تم تحديث MainActivity.java بجسر الطباعة');

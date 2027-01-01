package io.github.davidsoares_art.mapaastral;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import java.io.OutputStream;
import java.util.Collections;

/** Mostra a app web que vai dentro do APK. Não usa a internet. */
public class MainActivity extends Activity {
    // NÃO MUDAR: as pessoas e as versões do algoritmo ficam guardadas neste endereço.
    private static final String ORIGEM = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN;
    private static final String INICIO = ORIGEM + "/index.html";
    // As cores da app (light-dark no CSS) pedem este WebView; os telemóveis atualizam-no pela Play Store.
    private static final int WEBVIEW_MINIMO = 123;
    private static final int ESCOLHER = 1, GRAVAR = 2;

    // O WebView não descarrega ficheiros criados pela página; aqui passam-se à
    // app, que pergunta onde os gravar.
    private static final String GUIAO =
        "(() => {" +
        "const passar = async a => {" +
        "  const b = await (await fetch(a.href)).blob(), l = new FileReader();" +
        "  l.onload = () => MapaAstralAndroid.gravar(a.download || 'mapa-astral.json', b.type, l.result.split(',')[1] || '');" +
        "  l.readAsDataURL(b);" +
        "};" +
        "const nossa = a => a?.hasAttribute('download') && /^(blob|data):/.test(a.href);" +
        "const click = HTMLAnchorElement.prototype.click;" +
        "HTMLAnchorElement.prototype.click = function () { if (!this.isConnected && nossa(this)) passar(this); else click.call(this); };" +
        "addEventListener('click', e => { const a = e.target.closest?.('a'); if (nossa(a)) { e.preventDefault(); passar(a); } }, true);" +
        "})();";

    private WebView vista;
    private ValueCallback<Uri[]> escolha;
    private byte[] porGravar;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);

        if (versaoWebView() < WEBVIEW_MINIMO) {
            pedirWebView();
            return;
        }

        FrameLayout moldura = new FrameLayout(this);
        vista = new WebView(this);
        vista.setBackgroundColor(getColor(R.color.lapis));
        moldura.addView(vista);
        // Desde o Android 15 a app ocupa o ecrã todo: faixa azul atrás da hora,
        // e a cor da página atrás dos botões do sistema.
        View topo = new View(this), fundo = new View(this);
        topo.setBackgroundColor(getColor(R.color.lapis));
        fundo.setBackgroundColor(getColor(R.color.fundo));
        moldura.addView(topo, new FrameLayout.LayoutParams(-1, 0, Gravity.TOP));
        moldura.addView(fundo, new FrameLayout.LayoutParams(-1, 0, Gravity.BOTTOM));
        setContentView(moldura);
        if (Build.VERSION.SDK_INT >= 35) moldura.setOnApplyWindowInsetsListener((v, w) -> {
            Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) vista.getLayoutParams();
            p.setMargins(i.left, i.top, i.right, i.bottom);
            vista.setLayoutParams(p);
            altura(topo, i.top);
            altura(fundo, i.bottom);
            return WindowInsets.CONSUMED;
        });

        WebSettings d = vista.getSettings();
        d.setJavaScriptEnabled(true);
        d.setDomStorageEnabled(true);
        d.setAllowFileAccess(false);
        d.setAllowContentAccess(false);
        d.setUserAgentString(d.getUserAgentString() + " MapaAstralApp/android");

        WebViewAssetLoader.AssetsPathHandler ficheiros = new WebViewAssetLoader.AssetsPathHandler(this);
        WebViewAssetLoader servidor = new WebViewAssetLoader.Builder()
            .addPathHandler("/", caminho -> ficheiros.handle("web/" + caminho))
            .build();
        vista.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest pedido) {
                return servidor.shouldInterceptRequest(pedido.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                return abrirFora(pedido.getUrl());
            }
        });
        vista.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> resposta, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = resposta;
                // Qualquer tipo: muitos gestores de ficheiros não reconhecem .json e deixavam-no a cinzento.
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(i, ESCOLHER);
                } catch (ActivityNotFoundException e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });
        vista.addJavascriptInterface(new Ponte(), "MapaAstralAndroid");
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT))
            WebViewCompat.addDocumentStartJavaScript(vista, GUIAO, Collections.singleton(ORIGEM));

        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::recuar);

        if (estado == null || vista.restoreState(estado) == null) vista.loadUrl(INICIO);
    }

    private int versaoWebView() {
        PackageInfo p = WebViewCompat.getCurrentWebViewPackage(this);
        try {
            return p == null ? 0 : Integer.parseInt(p.versionName.split("\\.")[0]);
        } catch (RuntimeException e) {
            return WEBVIEW_MINIMO; // versão com outro formato: tenta-se abrir na mesma
        }
    }

    private void pedirWebView() {
        TextView t = new TextView(this);
        t.setText(R.string.webview_antigo);
        t.setTextColor(getColor(android.R.color.white));
        t.setTextSize(18);
        t.setGravity(Gravity.CENTER);
        int m = (int) (32 * getResources().getDisplayMetrics().density);
        t.setPadding(m, m, m, m);
        setContentView(t);
    }

    private static void altura(View v, int px) {
        v.getLayoutParams().height = px;
        v.requestLayout();
    }

    /** Ligações para outros sites abrem no browser. Devolve true se tratou da ligação. */
    private boolean abrirFora(Uri u) {
        if ((ORIGEM).equals(u.getScheme() + "://" + u.getAuthority())) return false;
        if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
            } catch (ActivityNotFoundException e) {
                avisar("Não há nenhum browser para abrir a ligação.");
            }
        }
        return true;
    }

    private void recuar() {
        if (vista != null && vista.canGoBack()) vista.goBack();
        else moveTaskToBack(true);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        recuar();
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        if (vista != null) vista.saveState(estado);
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        Uri u = resultado == RESULT_OK && dados != null ? dados.getData() : null;
        if (pedido == ESCOLHER && escolha != null) {
            escolha.onReceiveValue(u == null ? null : new Uri[]{u});
            escolha = null;
        } else if (pedido == GRAVAR) {
            byte[] b = porGravar;
            porGravar = null;
            if (u == null || b == null) return;
            try (OutputStream s = getContentResolver().openOutputStream(u, "wt")) {
                s.write(b);
                avisar("Ficheiro guardado.");
            } catch (Exception e) {
                avisar("Não foi possível guardar o ficheiro.");
            }
        }
    }

    private void avisar(String texto) {
        Toast.makeText(this, texto, Toast.LENGTH_SHORT).show();
    }

    private class Ponte {
        @JavascriptInterface
        public void gravar(String nome, String tipo, String base64) {
            byte[] b = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(() -> {
                porGravar = b;
                String t = tipo == null || tipo.isEmpty() ? "application/octet-stream" : tipo.split(";")[0];
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(t).putExtra(Intent.EXTRA_TITLE, nome);
                try {
                    startActivityForResult(i, GRAVAR);
                } catch (ActivityNotFoundException e) {
                    porGravar = null;
                    avisar("Não há onde guardar o ficheiro neste telemóvel.");
                }
            });
        }
    }
}

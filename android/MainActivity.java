package app.galexcode.mobile;
import android.app.Activity;
import android.content.Intent;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.net.Uri;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String BASE = "https://appassets.androidplatform.net/";
    private WebView web;
    private String pending;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if(state!=null) pending=state.getString("source");
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xff0d0e10);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.ime()|WindowInsets.Type.displayCutout());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web=new WebView(this);
        web.setBackgroundColor(0xff0d0e10);
        root.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings s=web.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setDomStorageEnabled(true);
        s.setJavaScriptEnabled(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();
                String path=uri.getPath();
                if(uri.toString().startsWith(BASE) && path!=null && path.matches("/(bin/)?[A-Za-z0-9_.-]+")){
                    String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".html")?"text/html":
                        path.endsWith(".css")?"text/css":path.endsWith(".json")?"application/json":
                        path.endsWith(".woff2")?"font/woff2":path.endsWith(".svg")?"image/svg+xml":"application/octet-stream";
                    try{
                        InputStream stream=getAssets().open("web"+path);
                        WebResourceResponse res=new WebResourceResponse(mime,mime.startsWith("text/")?"UTF-8":null,stream);
                        return res;
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.addJavascriptInterface(new Export(),"GalexAndroid");
        web.loadUrl(BASE+"index.html");
    }
    public class Export {
        @JavascriptInterface public void save(String name,String source){
            runOnUiThread(()->{
                if(pending!=null)return;
                pending=source;
                Intent pick=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,name);
                try { startActivityForResult(pick,1); }
                catch(Exception e){pending=null;notice("Could not open file picker");}
            });
        }
    }
    void notice(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
    @Override protected void onSaveInstanceState(Bundle b){
        if(pending!=null && pending.length()<150000)b.putString("source",pending);
        super.onSaveInstanceState(b);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=1)return;
        String text=pending;
        pending=null;
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        if(text==null){notice("Please save again");return;}
        Uri target=data.getData();
        new Thread(()->{
            try{
                try(OutputStream stream=getContentResolver().openOutputStream(target,"wt")){
                    stream.write(text.getBytes(StandardCharsets.UTF_8));
                }
                runOnUiThread(()->notice("File saved"));
            }catch(Exception e){runOnUiThread(()->notice("Save failed. Try another folder."));}
        }).start();
    }
}

package com.garagealign.pro;

import android.app.Activity;
import android.content.Intent;
import android.hardware.*;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;

public class MainActivity extends Activity implements SensorEventListener {
    private WebView web;
    private SensorManager manager;
    private Sensor sensor;
    private boolean listening, longAxisX;
    private final float[] matrix = new float[9];

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        manager = (SensorManager)getSystemService(SENSOR_SERVICE);
        sensor = manager.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR);
        if (sensor == null) sensor = manager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        web = new WebView(this);
        web.setKeepScreenOn(true);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((v,i) -> {
            v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(),
                         i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i;
        });
        web.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,String url){return true;}
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new AndroidBridge(),"AndroidApp");
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onResume(){
        super.onResume();
        // Sensor axes use the natural display orientation, including landscape tablets.
        android.view.Display display = getWindowManager().getDefaultDisplay();
        android.graphics.Point size = new android.graphics.Point();
        display.getRealSize(size);
        longAxisX = (size.x > size.y) != ((display.getRotation() & 1) != 0);
        listening = sensor != null && manager.registerListener(this,sensor,SensorManager.SENSOR_DELAY_GAME);
        web.evaluateJavascript("window.resetSensor && resetSensor()",null);
    }
    @Override protected void onPause(){
        listening=false;
        manager.unregisterListener(this);
        web.evaluateJavascript("window.resetSensor && resetSensor()",null);
        super.onPause();
    }
    @Override public void onAccuracyChanged(Sensor s,int accuracy){}
    @Override public void onSensorChanged(SensorEvent event){
        if(!listening) return;
        SensorManager.getRotationMatrixFromVector(matrix,event.values);
        // Project the long edge onto the ground. Its sign is immaterial modulo 180.
        int i = longAxisX ? 0 : 1;
        double yaw = Math.toDegrees(Math.atan2(matrix[i],matrix[3+i]));
        double tilt = -Math.toDegrees(Math.asin(Math.max(-1.0,Math.min(1.0,matrix[8]))));
        web.evaluateJavascript("window.onNativeSensor && onNativeSensor("+yaw+","+tilt+","+matrix[7]+","+ (event.timestamp/1000000.0) +",'"+(sensor.getType()==Sensor.TYPE_GAME_ROTATION_VECTOR?"GAME":"RV")+"')",null);
    }
    public class AndroidBridge {
        @JavascriptInterface public void tick(){ web.post(() -> web.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY)); }
        @JavascriptInterface public boolean sensorsAvailable(){return sensor != null;}
        @JavascriptInterface public void share(String report,boolean ru){
            runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,report);
                try {startActivity(Intent.createChooser(send,ru?"Поделиться отчётом":"Share report"));}
                catch(android.content.ActivityNotFoundException e){
                    Toast.makeText(MainActivity.this,ru?"Нет приложения для отправки":"No sharing app found",Toast.LENGTH_SHORT).show();
                }
            });
        }
    }
    @Override protected void onDestroy(){
        web.removeJavascriptInterface("AndroidApp");
        web.destroy();
        super.onDestroy();
    }
}

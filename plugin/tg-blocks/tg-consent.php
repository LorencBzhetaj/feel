<?php
/**
 * TG Consent — pjesë e TG Blocks. Banner pëlqimi për Google Analytics 4 me Google Consent Mode v2.
 *  - Aktiv vetëm kur site-config.php ka 'ga4_id'.
 *  - Para zgjedhjes: analytics_storage = denied -> GA4 s'vendos cookies.
 *  - Prano -> cookie tg_consent=granted (180 ditë) + consent update. Refuzo -> tg_consent=denied + fshihen _ga*.
 *  - Çdo element [data-tg-consent] (p.sh. "Cookie settings" te footer-i) e rihap banner-in.
 *  - Nëse kodi gtag i GA4 është ende te Divi -> Integration, ai ngarkohet (pa cookies deri në pëlqim);
 *    nëse hiqet prej andej, plugin-i e ngarkon VETË dhe VETËM pas pëlqimit (rekomandohet).
 *  - Pas aktivizimit: përditëso Politikën e Cookies me listën REALE të cookies (verifikuar te shfletuesi).
 * Çaktivizim: define( 'TG_CONSENT_DISABLED', true ).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function tg_consent_ga() { return (string) tg_cfg( 'ga4_id' ); }
function tg_consent_disabled() {
	return tg_consent_ga() === '' || ( defined( 'TG_CONSENT_DISABLED' ) && TG_CONSENT_DISABLED ) || is_admin() || is_feed() || wp_doing_ajax()
		|| ( defined( 'REST_REQUEST' ) && REST_REQUEST );
}
function tg_consent_divi_has_ga() {
	if ( ! function_exists( 'et_get_option' ) ) { return false; }
	$code = (string) et_get_option( 'divi_integration_head', '' ) . (string) et_get_option( 'divi_integration_body', '' );
	return strpos( $code, tg_consent_ga() ) !== false;
}

/* <head> prioriteti 0: pëlqimi i paracaktuar PARA çdo kodi gtag */
add_action( 'wp_head', function () {
	if ( tg_consent_disabled() ) { return; }
	$cfg = array( 'id' => tg_consent_ga(), 'self' => ! tg_consent_divi_has_ga(), 'path' => defined( 'COOKIEPATH' ) && COOKIEPATH ? COOKIEPATH : '/' );
	echo "<script>\n";
	echo 'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}' . "\n";
	echo 'window.tgConsentCfg=' . wp_json_encode( $cfg, JSON_UNESCAPED_SLASHES ) . ";\n";
	echo "(function(){var c=(document.cookie.match(/(?:^|; )tg_consent=(granted|denied)/)||[])[1]||'';window.tgConsentState=c;\n";
	echo "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:c==='granted'?'granted':'denied',wait_for_update:500});\n";
	/* pëlqim i ruajtur: page_view në radhë menjëherë, gtag.js (~150 KB) pas load + kohë e lirë -> s'rëndon TBT */
	echo "if(c==='granted'&&window.tgConsentCfg.self){gtag('js',new Date());gtag('config',window.tgConsentCfg.id);window.tgGaLoaded=1;var inj=function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+window.tgConsentCfg.id;document.head.appendChild(s);};var later=function(){setTimeout(function(){(window.requestIdleCallback||function(f){f();})(inj,{timeout:2000});},300);};if(document.readyState==='complete')later();else window.addEventListener('load',later);}})();\n";
	echo "</script>\n";
}, 0 );

add_action( 'wp_footer', function () {
	if ( tg_consent_disabled() ) { return; }
	$t   = (array) tg_t( tg_cfg( 'consent_text' ) );
	$t   = array_replace( array( 'title' => 'Cookies', 'text' => '', 'more' => 'Cookie Policy', 'accept' => 'Accept', 'reject' => 'Reject', 'label' => 'Cookie consent' ), $t );
	$pol = (string) tg_t( tg_cfg( 'cookie_policy' ) );
	?>
<div id="tg-consent" class="tg-consent" role="dialog" aria-live="polite" aria-label="<?php echo esc_attr( $t['label'] ); ?>" hidden>
  <p class="tg-consent__title"><?php echo esc_html( $t['title'] ); ?></p>
  <p class="tg-consent__text"><?php echo esc_html( $t['text'] ); ?><?php if ( $pol !== '' ) : ?> <a href="<?php echo esc_url( home_url( $pol ) ); ?>"><?php echo esc_html( $t['more'] ); ?></a><?php endif; ?></p>
  <div class="tg-consent__btns">
    <button type="button" class="tg-consent__btn tg-consent__btn--no" data-tg-choice="denied"><?php echo esc_html( $t['reject'] ); ?></button>
    <button type="button" class="tg-consent__btn tg-consent__btn--yes" data-tg-choice="granted"><?php echo esc_html( $t['accept'] ); ?></button>
  </div>
</div>
<style>
.tg-consent{position:fixed;left:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:100000;width:420px;max-width:calc(100vw - 24px);background:#fff;border:1px solid var(--tg-border,#ddd);border-radius:var(--radius,16px);box-shadow:var(--shadow,0 10px 30px rgba(0,0,0,.12));padding:18px 20px;font-family:var(--tg-font-body,system-ui,sans-serif);color:var(--tg-text,#222);box-sizing:border-box}
.tg-consent[hidden]{display:none!important}
.tg-consent__title{margin:0 0 6px!important;padding:0!important;font:700 16px/1.3 var(--tg-font-head,system-ui,sans-serif)!important;color:var(--tg-dark,#111)!important}
.tg-consent__text{margin:0 0 14px!important;padding:0!important;font-size:14px!important;line-height:1.55!important;color:var(--tg-text-2,#555)!important}
.tg-consent__text a{color:var(--tg-primary,#222)!important;font-style:normal!important;font-weight:600;text-decoration:underline}
.tg-consent__btns{display:flex;gap:10px}
.tg-consent__btn{flex:1;min-height:44px;border-radius:999px;font:600 14px/1 var(--tg-font-body,system-ui,sans-serif);cursor:pointer;border:1.5px solid var(--tg-primary,#222);transition:background .2s,color .2s}
.tg-consent__btn--no{background:#fff;color:var(--tg-primary,#222)}
.tg-consent__btn--yes{background:var(--tg-primary,#222);color:#fff}
.tg-consent__btn--yes:hover{background:var(--tg-secondary,#444);border-color:var(--tg-secondary,#444)}
.tg-consent__btn:focus-visible{outline:3px solid var(--tg-primary,#222);outline-offset:2px}
@media (max-width:600px){.tg-consent{left:12px;right:12px;width:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px));padding:16px}}
</style>
<script>
(function(){
  var box=document.getElementById('tg-consent'); if(!box) return;
  var cfg=window.tgConsentCfg||{}, MAX=15552000; /* 180 ditë */
  function setCookie(v){ document.cookie='tg_consent='+v+';max-age='+MAX+';path='+(cfg.path||'/')+';SameSite=Lax'+(location.protocol==='https:'?';Secure':''); }
  function dropGa(){ var host=location.hostname, dom=host.split('.').slice(-2).join('.');
    document.cookie.split('; ').forEach(function(c){ var n=c.split('=')[0]; if(/^_ga($|_)|^_gid$|^_gat/.test(n)){
      ['', ';domain='+host, ';domain=.'+dom].forEach(function(d){ document.cookie=n+'=;max-age=0;path=/'+d; }); } }); }
  function loadGa(){ if(!cfg.self||window.tgGaLoaded) return; var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+cfg.id; document.head.appendChild(s); gtag('js',new Date()); gtag('config',cfg.id); window.tgGaLoaded=1; }
  function choose(v){ setCookie(v); window.tgConsentState=v; gtag('consent','update',{analytics_storage:v}); if(v==='granted') loadGa(); else dropGa(); box.hidden=true; }
  box.addEventListener('click',function(e){ var b=e.target.closest('[data-tg-choice]'); if(b) choose(b.getAttribute('data-tg-choice')); });
  document.addEventListener('click',function(e){ var a=e.target.closest('[data-tg-consent]'); if(!a) return; e.preventDefault(); box.hidden=false; var f=box.querySelector('.tg-consent__btn--yes'); if(f) f.focus(); });
  if(!window.tgConsentState) box.hidden=false;
})();
</script>
	<?php
}, 5 );

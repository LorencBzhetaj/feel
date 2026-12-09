<?php
/**
 * TG Events — pjesë e TG Blocks. Konvertimet:
 *   phone_click, email_click, whatsapp_click — lidhjet tel: / mailto: / WhatsApp
 *   generate_lead                            — formular FormCraft i dërguar me sukses (form_id)
 *   cta_click                                — sipas 'cta_rules' te site-config.php
 *   share                                    — butona me klasën .tg-share__list (method = aria-label)
 *   file_download                            — .pdf / .gpx / .zip
 * Numëruesi anonim (tg-stats.php) i merr për të gjithë; GA4 vetëm kur tg_consent=granted.
 * "placement" = namespace-i i bllokut ku ndodhi klikimi (p.sh. tg-foot). Asnjë e dhënë personale.
 * Çaktivizim: define( 'TG_EVENTS_DISABLED', true ).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'wp_footer', function () {
	if ( is_admin() || ( defined( 'TG_EVENTS_DISABLED' ) && TG_EVENTS_DISABLED ) || ( function_exists( 'et_core_is_fb_enabled' ) && et_core_is_fb_enabled() ) ) { return; }
	$rules = array();
	foreach ( (array) tg_cfg( 'cta_rules' ) as $r ) {
		if ( empty( $r['cta'] ) ) { continue; }
		$x = array( 'cta' => (string) $r['cta'] );
		if ( ! empty( $r['class'] ) ) { $x['cls'] = (string) $r['class']; }
		/* regex PHP '#…#' -> burimi për new RegExp() në JS (pa ndarësit/flamujt) */
		if ( ! empty( $r['href'] ) && preg_match( '/^(.)(.*)\1[a-z]*$/s', (string) $r['href'], $m ) ) { $x['re'] = $m[2]; }
		$rules[] = $x;
	}
	?>
<script>
(function(){
  var RULES=<?php echo wp_json_encode( $rules, JSON_UNESCAPED_SLASHES ); ?>;
  function ok(){ return window.tgConsentState==='granted' && typeof window.gtag==='function'; }
  function place(el){ for(var n=el;n&&n!==document.body;n=n.parentElement){ var c=(n.className&&n.className.baseVal===undefined)?String(n.className):''; var m=c.match(/(?:^|\s)(tg-[a-z0-9]+)(?=\s|$)/); if(m) return m[1]; } return 'other'; }
  function ev(name,p){ p=p||{};
    if(typeof window.tgHit==='function'){ try{ window.tgHit(name, p.cta||p.method||p.form_id||p.file_extension||''); }catch(e){} }
    if(!ok()) return; try{ p.page_language=(document.documentElement.lang||'').slice(0,2); gtag('event',name,p); }catch(e){} }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a,button'); if(!a) return;
    var sh=a.closest('.tg-share__list');
    if(sh){ ev('share',{method:(a.getAttribute('data-method')||a.getAttribute('aria-label')||'').toLowerCase(),content_type:'article'}); return; }
    var h=(a.getAttribute('href')||'').trim(), hl=h.toLowerCase(), pl=place(a);
    if(hl.indexOf('tel:')===0) return ev('phone_click',{placement:pl});
    if(hl.indexOf('mailto:')===0) return ev('email_click',{placement:pl});
    if(/^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/|^whatsapp:/.test(hl)) return ev('whatsapp_click',{placement:pl});
    var fx=hl.match(/\.(gpx|pdf|zip)(\?|#|$)/); if(fx) return ev('file_download',{file_name:h.split('/').pop().split('?')[0],file_extension:fx[1],placement:pl});
    for(var i=0;i<RULES.length;i++){ var r=RULES[i];
      if((r.cls&&a.classList.contains(r.cls))||(r.re&&new RegExp(r.re).test(hl))) return ev('cta_click',{cta:r.cta,placement:pl}); }
  },true);
  function fcInit(){ if(!window.jQuery) return;
    jQuery(document).on('formcraft_submit_result',function(x,form,res){
      if(!res||typeof res.success==='undefined') return;
      var f=form&&form.jquery?form[0]:form, id='', w=f&&f.closest?f.closest('[class*="fc-form-"]'):null, m=w&&String(w.className).match(/fc-form-(\d+)/);
      if(m) id=m[1];
      ev('generate_lead',{form_id:id||'unknown',placement:f?place(f):'other'});
    }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fcInit); else fcInit();
})();
</script>
	<?php
}, 30 );

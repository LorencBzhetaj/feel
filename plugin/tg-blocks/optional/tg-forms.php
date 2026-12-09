<?php
/**
 * TG Forms — OPSIONAL (vetëm për sitet me FormCraft). Kopjoje te dosja kryesore e plugin-it për ta aktivizuar.
 * Formularët FormCraft ([fc id="N"]) ngarkohen kur vizitori u afrohet, jo me faqen.
 *  - Pse: faqet me formular NUK ruhen nga WP Super Cache (TTFB ~3× më i gjatë) dhe ngarkonin 4 CSS + 9 skripte FormCraft/jQuery UI edhe kur vizitori s'e hapte formularin.
 *  - Si: në faqe del një vend-mbajtës <div class="tg-fc-lazy" data-tg-fc="N">. Kur vizitori i afrohet (ose pas
 *    ngarkimit të faqes, nëse formulari duket që në fillim), JS merr nga REST tg/v1/form?id=N HTML-në e formularit
 *    + CSS/JS-të e FormCraft (të njëjtat skedarë, i njëjti rend) dhe i vendos. FormCraft nis vetë (jQuery ready).
 *  - Siguria: nëse REST dështon, vend-mbajtësi kthehet në lidhje "?tg_fc=1" = faqja me formularin si më parë.
 *  - Vetëm vizitorët pa hyrje; [fc] me atribute të tjera (popup etj.) mbeten si më parë.
 * Çaktivizim (formularët si më parë): define( 'TG_FC_LAZY_DISABLED', true ) te wp-config.php.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( defined( 'TG_FC_LAZY_DISABLED' ) && TG_FC_LAZY_DISABLED ) { return; }

/* A vlen ngarkimi i vonuar për këtë kërkesë? */
function tg_fc_lazy_on() {
	if ( ! empty( $GLOBALS['tg_fc_rendering'] ) ) { return false; }          // REST: formulari i vërtetë
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_feed() ) { return false; }
	if ( is_user_logged_in() || isset( $_GET['tg_fc'] ) ) { return false; }   // redaktorët + rruga rezervë
	if ( function_exists( 'et_core_is_fb_enabled' ) && et_core_is_fb_enabled() ) { return false; }
	return true;
}
/* [fc id="N"] pa atribute të tjera */
function tg_fc_simple_id( $attr ) {
	$attr = (array) $attr;
	if ( count( $attr ) !== 1 || ! isset( $attr['id'] ) || ! ctype_digit( (string) $attr['id'] ) ) { return 0; }
	return (int) $attr['id'];
}
/* Teksti ka [fc …] dhe të gjitha janë të thjeshta (-> faqja s'ka nevojë për CSS/JS të FormCraft-it që në fillim) */
function tg_fc_all_simple( $text ) {
	if ( strpos( $text, '[fc' ) === false ) { return false; }
	preg_match_all( '/\[fc\b[^\]]*\]/', $text, $all );
	preg_match_all( '/\[fc\s+id=["\']?\d+["\']?\s*\]/', $text, $simple );
	return count( $all[0] ) === count( $simple[0] );
}

add_filter( 'pre_do_shortcode_tag', 'tg_fc_placeholder', 10, 3 );
function tg_fc_placeholder( $ret, $tag, $attr ) {
	if ( $tag !== 'fc' || $ret !== false || ! tg_fc_lazy_on() ) { return $ret; }
	$id = tg_fc_simple_id( $attr );
	if ( ! $id ) { return $ret; }
	$GLOBALS['tg_fc_lazy_used'] = true;
	$msg = tg_t( array( 'en' => 'Loading the form…', 'sq' => 'Po ngarkohet formulari…' ) );
	/* pa JS: email + WhatsApp nga site-config.php (vetëm kur janë dhënë) */
	$alt = array();
	if ( tg_cfg( 'email' ) ) { $alt[] = '<a href="mailto:' . esc_attr( tg_cfg( 'email' ) ) . '">' . esc_html( tg_cfg( 'email' ) ) . '</a>'; }
	if ( tg_cfg( 'whatsapp' ) ) { $alt[] = '<a href="https://wa.me/' . esc_attr( tg_cfg( 'whatsapp' ) ) . '">WhatsApp</a>'; }
	$ns  = tg_t( array( 'en' => 'The form needs JavaScript.', 'sq' => 'Formulari kërkon JavaScript.' ) ) . ( $alt ? ' ' . implode( ' · ', $alt ) : '' );
	return '<div class="tg-fc-lazy" data-tg-fc="' . $id . '" style="min-height:320px;display:flex;align-items:center;justify-content:center;text-align:center">'
		. '<p class="tg-fc-lazy__msg" role="status" style="margin:0;font-size:14px;color:var(--tg-text-2,#555)">' . esc_html( $msg ) . '</p>'
		. '<noscript><p style="margin:0;font-size:14px">' . $ns . '</p></noscript></div>';
}

/* REST: HTML-ja e formularit + CSS/JS-të e tij (të printuara nga WordPress, me të dhënat e lokalizimit) */
add_action( 'rest_api_init', function () {
	register_rest_route( 'tg/v1', '/form', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'args'                => array( 'id' => array( 'required' => true, 'validate_callback' => function ( $v ) { return ctype_digit( (string) $v ) && (int) $v > 0 && (int) $v < 100000; } ) ),
		'callback'            => 'tg_fc_rest',
	) );
} );
function tg_fc_rest( $req ) {
	$id = (int) $req['id'];
	if ( ! shortcode_exists( 'fc' ) ) { return new WP_Error( 'tg_fc_missing', 'FormCraft', array( 'status' => 503 ) ); }
	$GLOBALS['tg_fc_rendering'] = true;
	/* regjistrimet/radha e skripteve si në një faqe me formular (FormCraft, tg-perf: CSS + jQuery Migrate mbahen) */
	ob_start();                       // çdo output/paralajmërim i rastësishëm s'duhet të prishë JSON-in
	do_action( 'wp_enqueue_scripts' );
	ob_end_clean();
	$html = do_shortcode( '[fc id="' . $id . '"]' );
	if ( trim( (string) $html ) === '' ) {
		return new WP_Error( 'tg_fc_empty', 'Form not found', array( 'status' => 404 ) );
	}
	$keep = function ( $deps, $h ) {
		if ( $h === 'jquery-migrate' ) { return true; }
		$src = isset( $deps->registered[ $h ] ) ? (string) $deps->registered[ $h ]->src : '';
		return strpos( $src, '/formcraft' ) !== false || strpos( $src, '/js/jquery/ui/' ) !== false;
	};
	$print = function ( $deps ) use ( $keep ) {
		$deps->to_do = array();
		$deps->all_deps( $deps->queue );
		ob_start();
		foreach ( $deps->to_do as $h ) { if ( $keep( $deps, $h ) ) { $deps->do_item( $h ); } }
		return ob_get_clean();
	};
	$css = $print( wp_styles() );
	$js  = $print( wp_scripts() );
	/* FormCraft printon te wp_footer "var FC_Validation_N = {…}" (mesazhet e validimit; form.min.js i lexon) -> para skripteve */
	ob_start();
	do_action( 'wp_footer' );
	$foot = (string) ob_get_clean();
	if ( preg_match_all( '#<script\b(?![^>]*\bsrc=)[^>]*>(?:(?!</script>).)*?\bFC_Validation_\d+\s*=(?:(?!</script>).)*</script>#is', $foot, $m ) ) {
		$js = implode( "\n", $m[0] ) . "\n" . $js;
	}
	$res = new WP_REST_Response( array( 'html' => $html, 'css' => $css, 'js' => $js ) );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/* Faqja: pa CSS/JS të FormCraft-it që në fillim (tg-perf.php i pyet këto) */
function tg_fc_page_lazy() {
	if ( ! tg_fc_lazy_on() || ! is_singular() ) { return false; }
	$c = (string) get_post_field( 'post_content', get_queried_object_id() );
	if ( strpos( $c, '[fc' ) !== false && ! tg_fc_all_simple( $c ) ) { return false; }
	if ( preg_match_all( '/\[tg_block[^\]]*file=["\']([a-z0-9\-_]+)["\']/i', $c, $m ) ) {
		$dir = wp_upload_dir()['basedir'] . '/tg-blocks/';
		foreach ( array_unique( $m[1] ) as $name ) {
			$f = $dir . $name . '.html';
			if ( ! file_exists( $f ) ) { continue; }
			$b = (string) file_get_contents( $f );
			if ( strpos( $b, '[fc' ) !== false && ! tg_fc_all_simple( $b ) ) { return false; }
		}
	}
	return true;
}

/* JS: ngarko formularin kur afrohet (pas "load" ose ndërveprimit të parë), CSS/JS me radhë */
add_action( 'wp_footer', function () {
	if ( empty( $GLOBALS['tg_fc_lazy_used'] ) ) { return; }
	$api = esc_url_raw( rest_url( 'tg/v1/form' ) );
	$err = tg_t( array( 'en' => 'The form did not load. Open it here', 'sq' => 'Formulari nuk u ngarkua. Hapeni këtu' ) );
	?>
<script>
(function(){
  var ph=[].slice.call(document.querySelectorAll('.tg-fc-lazy')); if(!ph.length) return;
  var API=<?php echo wp_json_encode( $api ); ?>, ERR=<?php echo wp_json_encode( $err ); ?>, assets=null;
  function fallback(el){ var u=new URL(location.href); u.searchParams.set('tg_fc','1'); u.hash=''; var a=document.createElement('a'); a.href=u.toString(); a.textContent=ERR+' →'; a.style.cssText='font-weight:600;color:var(--tg-primary,#073B32)'; var p=el.querySelector('.tg-fc-lazy__msg'); if(p){ p.textContent=''; p.appendChild(a); } }
  function run(old){ var s=document.createElement('script'); for(var i=0;i<old.attributes.length;i++) s.setAttribute(old.attributes[i].name,old.attributes[i].value); s.text=old.text; return s; }
  /* skriptet me radhë: i jashtmi pret "load" para se të vazhdojë (si në faqe) */
  function chain(list,i,done){ if(i>=list.length) return done(); var old=list[i];
    if(old.id&&document.getElementById(old.id)) return chain(list,i+1,done);
    var s=run(old); if(s.src){ s.async=false; s.onload=s.onerror=function(){ chain(list,i+1,done); }; document.body.appendChild(s); } else { document.body.appendChild(s); chain(list,i+1,done); } }
  function parse(h){ var t=document.createElement('template'); t.innerHTML=h||''; return t.content; }
  function load(el){
    if(el.getAttribute('data-tg-state')) return; el.setAttribute('data-tg-state','1');
    fetch(API+(API.indexOf('?')>-1?'&':'?')+'id='+encodeURIComponent(el.getAttribute('data-tg-fc')),{credentials:'same-origin'})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(d){
        if(!d||typeof d.html!=='string'||!d.html.trim()) throw 0;
        var frag=parse(d.html), inl=[].slice.call(frag.querySelectorAll('script'));
        inl.forEach(function(s){ s.parentNode.removeChild(s); });
        el.removeAttribute('style'); el.textContent=''; el.appendChild(frag);
        inl.forEach(function(s){ el.appendChild(run(s)); });
        if(!assets){ assets=1;
          [].slice.call(parse(d.css).querySelectorAll('link,style')).forEach(function(n){ if(!(n.id&&document.getElementById(n.id))) document.head.appendChild(n); });
          chain([].slice.call(parse(d.js).querySelectorAll('script')),0,function(){ el.setAttribute('data-tg-state','2'); });
        }
      })
      .catch(function(){ el.setAttribute('data-tg-state','err'); fallback(el); });
  }
  var started=false;
  function start(){ if(started) return; started=true;
    if(!('IntersectionObserver' in window)){ ph.forEach(load); return; }
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); load(e.target); } }); },{rootMargin:'800px 0px'});
    ph.forEach(function(p){ io.observe(p); });
  }
  if(document.readyState==='complete') start(); else window.addEventListener('load',start);
  ['scroll','touchstart','keydown','click'].forEach(function(t){ window.addEventListener(t,start,{once:true,passive:true}); });
})();
</script>
	<?php
}, 40 );

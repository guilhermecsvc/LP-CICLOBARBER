/* CicloBarber: aviso de cookies + Pixel da Meta (só depois de "Aceitar").
   - O ID do Pixel fica numa constante única: CONFIG.META_PIXEL_ID (abaixo).
   - Sem escolha ou com "Recusar": nenhum script da Meta é carregado.
   - Nenhum dado pessoal (nome, e-mail, telefone) é enviado ao Pixel.
   - Este arquivo é usado só pela página de vendas (ciclobarber.com.br), nunca pelo app. */
(function () {
  "use strict";
  window.CONFIG = window.CONFIG || {};
  window.CONFIG.META_PIXEL_ID = "4711860042366300";

  var ID = window.CONFIG.META_PIXEL_ID;
  var KEY = "cb_cookies_pixel";            /* valores: "aceito" ou "recusado" */
  var loaded = false;
  var pending = [];                          /* eventos que aconteceram antes da escolha */

  function lerEscolha() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function gravarEscolha(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function apagarCookiesMeta() {
    var nomes = ["_fbp", "_fbc"], host = location.hostname, partes = host.split("."), dominios = [host, "." + host];
    if (partes.length > 2) dominios.push("." + partes.slice(-3).join("."));
    if (partes.length > 1) dominios.push("." + partes.slice(-2).join("."));
    nomes.forEach(function (n) {
      dominios.forEach(function (d) { document.cookie = n + "=; Max-Age=0; path=/; domain=" + d; });
      document.cookie = n + "=; Max-Age=0; path=/";
    });
  }

  function carregarPixel() {
    if (loaded) return;
    loaded = true;
    /* código base oficial da Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* desliga a configuração automática (cliques e dados de formulário lidos pela Meta) */
    window.fbq("set", "autoConfig", false, ID);
    window.fbq("init", ID);
    window.fbq("track", "PageView");
    var fila = pending; pending = [];
    fila.forEach(function (p) { window.fbq("track", p[0], p[1]); });
  }

  /* Dispara um evento padrão. Aceito: envia. Sem escolha: guarda até a escolha. Recusado: ignora. */
  window.cbPixel = function (nome, params) {
    var e = lerEscolha();
    if (e === "recusado") return false;
    if (e === "aceito" && loaded && window.fbq) { window.fbq("track", nome, params || {}); return true; }
    if (!e) pending.push([nome, params || {}]);
    return false;
  };

  /* ---------- aviso de cookies ---------- */
  var caixa = null, ultimoFoco = null;

  function css() {
    if (document.getElementById("cb-ck-css")) return;
    var s = document.createElement("style"); s.id = "cb-ck-css";
    s.textContent =
      "#cb-ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:100000;max-width:720px;margin:0 auto;background:#1D2426;color:#F3F0E8;border:1px solid #3a4548;border-radius:14px;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.55);font:15px/1.5 Inter,system-ui,sans-serif}" +
      "#cb-ck p{margin:0 0 12px}#cb-ck a{color:#C9F264}" +
      "#cb-ck .r{display:flex;gap:10px;flex-wrap:wrap}" +
      "#cb-ck button{flex:1 1 140px;min-height:44px;padding:10px 18px;border-radius:10px;font:600 1rem Inter,system-ui,sans-serif;cursor:pointer;border:1.5px solid #C9F264}" +
      "#cb-ck button.a{background:#C9F264;color:#111315}#cb-ck button.n{background:#F3F0E8;color:#111315;border-color:#F3F0E8}" +
      "#cb-ck button:focus-visible,#cb-ck a:focus-visible{outline:3px solid #fff;outline-offset:2px}";
    document.head.appendChild(s);
  }

  function fechar() { if (caixa && caixa.parentNode) caixa.parentNode.removeChild(caixa); caixa = null; if (ultimoFoco && ultimoFoco.focus) { try { ultimoFoco.focus(); } catch (e) {} } ultimoFoco = null; }

  function escolher(v) {
    var antes = lerEscolha();
    gravarEscolha(v);
    fechar();
    if (v === "aceito") { carregarPixel(); return; }
    pending = [];
    if (antes === "aceito") { apagarCookiesMeta(); location.reload(); }   /* tira o Pixel da página */
  }

  function mostrar(foco) {
    if (caixa) return;
    css();
    ultimoFoco = foco ? document.activeElement : null;
    caixa = document.createElement("div");
    caixa.id = "cb-ck"; caixa.setAttribute("role", "region"); caixa.setAttribute("aria-label", "Aviso de cookies");
    caixa.innerHTML =
      '<p>Usamos o <strong>Pixel da Meta</strong>, só se você aceitar, para medir o resultado dos nossos anúncios. Ele usa cookies. ' +
      'Se recusar, nada é carregado e o site funciona igual. <a href="/privacidade#cookies">Saiba mais</a>.</p>' +
      '<div class="r"><button type="button" class="a" id="cb-ck-a">Aceitar</button><button type="button" class="n" id="cb-ck-n">Recusar</button></div>';
    document.body.appendChild(caixa);
    document.getElementById("cb-ck-a").addEventListener("click", function () { escolher("aceito"); });
    document.getElementById("cb-ck-n").addEventListener("click", function () { escolher("recusado"); });
    if (foco) document.getElementById("cb-ck-a").focus();
  }

  function iniciar() {
    var e = lerEscolha();
    if (e === "aceito") carregarPixel();
    else if (e !== "recusado") mostrar(false);
    /* link "Preferências de cookies" no rodapé */
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("[data-cookie-pref]");
      if (a) { ev.preventDefault(); mostrar(true); }
      /* Contact: clique em qualquer link para o WhatsApp */
      var w = ev.target.closest && ev.target.closest('a[href^="https://wa.me/"]');
      if (w && /^https:\/\/wa\.me\/\d/.test(w.getAttribute("href"))) {
        window.cbPixel("Contact", {content_name: w.hasAttribute("data-teste") ? "teste_gratis" : "duvida"});
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

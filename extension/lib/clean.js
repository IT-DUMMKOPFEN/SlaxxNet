// Removes tracking parameters and unpacks redirect addresses. Works offline, nothing is opened.
const ANY = /^(utm_\w+|wt_mc|wt\.mc_\w+|wt_zmc|fbclid|gclid|gclsrc|gbraid|wbraid|dclid|msclkid|yclid|ysclid|twclid|ttclid|igsh|igshid|epik|li_fat_id|mc_cid|mc_eid|mkt_tok|_hsenc|_hsmi|__hstc|__hssc|__hsfp|hsctatracking|vero_id|vero_conv|oly_anon_id|oly_enc_id|rb_clickid|s_cid|s_kwcid|ef_id|at_medium|at_campaign|at_custom\d|at_recipient_\w+|pk_\w+|piwik_\w+|mtm_\w+|matomo_\w+|ns_(campaign|mchannel|source|linkname|fee)|xtor|cmpid|icid|ncid|zanpid|awc|irclickid|irgwc|cjevent|guccounter|guce_referrer\w*|_openstat|wickedid|_branch_match_id|_branch_referrer|ga_\w+|_ga|_gl|trk_\w+|sc_cid|srsltid|tduid|adjust_\w+|sfmc_\w+)$/i;
const SITE = [
  [/(^|\.)amazon\.\w+(\.\w+)?$/, /^(ref_?|tag|linkcode|linkid|ascsubtag|creative|creativeasin|camp|pd_rd_\w+|pf_rd_\w+|qid|sr|sprefix|crid|dib|dib_tag|keywords|content-id|smid|th_ref|cv_ct_cx|social_share|_encoding|psc|spla|sp_csd|aref|skiptwisterog|starsleft|dchild)$/i],
  [/(^|\.)youtube\.com$|^youtu\.be$/, /^(si|feature|pp|ab_channel|kw|embeds_\w+|source_ve_path)$/i], [/(^|\.)spotify\.com$/, /^(si|context|sp_cid|nd|dlsi|pt)$/i], [/(^|\.)(twitter|x)\.com$/, /^(s|t|ref_src|ref_url|cn|cxt)$/i],
  [/(^|\.)instagram\.com$/, /^(ig_\w+|hl|img_index_ref)$/i], [/(^|\.)tiktok\.com$/, /^(_r|_t|_d|is_from_webapp|sender_device|web_id|share_\w+|sec_uid|sec_user_id|tt_from|u_code|preview_pb|checksum|is_copy_url|refer|source|timestamp|user_id)$/i],
  [/(^|\.)facebook\.com$/, /^(__\w+(\[\d+\])?|mibextid|rdid|share_url|ref|refsrc|hc_\w+|fref|sfnsn|extid|acontext|paipv|eav)$/i], [/(^|\.)reddit\.com$/, /^(share_id|rdt|ref|ref_source|correlation_id|\$\w+)$/i], [/(^|\.)linkedin\.com$/, /^(trk|trackingid|refid|lipi|midtoken|midsig|trkemail|ebp|rcm|origin)$/i],
  [/(^|\.)ebay\.\w+(\.\w+)?$/, /^(_trk\w+|_from|hash|mkevt|mkcid|mkrid|campid|toolid|customid|amdata|ssspo|sssrc|ssuid|var_ref|itmmeta|itmprp|epid_ref|media|widget_ver)$/i], [/(^|\.)aliexpress\.\w+$/, /^(spm|scm|scm_id|scm-url|pvid|algo_\w+|aff_\w+|sk|terminal_id|gps-id|pdp_\w+|curpagelogid|utparam\w*|btsid|ws_ab_test|tt|dp|cv|af|mall_affr)$/i],
  [/(^|\.)google\.\w+(\.\w+)?$/, /^(ved|ei|sa|usg|sca_esv|sca_upv|sxsrf|gs_lcrp|gs_lp|gs_ssp|sclient|oq|aqs|sourceid|ie|uact|biw|bih|dpr|iflsig|fbs|source|rlz|client|cshid|sei|ictx|cs|csui|mstk|bvm|psig|ust|opi)$/i], [/(^|\.)bing\.com$/, /^(form|cvid|qs|sp|sc|sk|ghc|lq|pq|ghsh|ghacc|ghpl|refig|pc|ncid)$/i],
];
// address inside an address: [host, path, parameter names]
const WRAP = [[/(^|\.)google\.\w+(\.\w+)?$/, /^\/url$/, ['q', 'url']], [/^(l|lm)\.(facebook|instagram|messenger)\.com$/, /^\/l\.php$|^\/$/, ['u']], [/(^|\.)youtube\.com$/, /^\/redirect$/, ['q']], [/\.safelinks\.protection\.outlook\.com$/, /./, ['url']], [/^out\.reddit\.com$/, /./, ['url']], [/(^|\.)linkedin\.com$/, /^\/(redir\/redirect|safety\/go)\/?$/, ['url']], [/^(www\.)?duckduckgo\.com$/, /^\/l\/?$/, ['uddg']], [/^(steamcommunity\.com|store\.steampowered\.com)$/, /^\/linkfilter\/?$/, ['u', 'url']], [/^(www\.)?awin1\.com$/, /^\/(cread|awclick)\.php$/, ['ued', 'p']], [/^exit\.sc$/, /./, ['url']], [/^vk\.com$/, /^\/away\.php$/, ['to']], [/^slack-redir\.net$/, /./, ['url']], [/^(www\.)?getpocket\.com$/, /^\/redirect$/, ['url']], [/^disq\.us$/, /^\/url$/, ['url']], [/^href\.li$/, /./, []]];
export function parse(s) { s = String(s || '').trim().replace(/^<|>$/g, ''); if (!s) return null; if (!/^[a-z][a-z0-9+.-]*:/i.test(s) && /^[\w-]+(\.[\w-]+)+([/?#:]|$)/.test(s)) s = 'https://' + s; try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } }
export function clean(input) {
  let u = parse(input); if (!u) return null; const removed = [], unpacked = [];
  for (let i = 0; i < 5; i++) {
    const w = WRAP.find(([h, p]) => h.test(u.hostname) && p.test(u.pathname)); if (!w) break;
    const inner = w[2].length ? w[2].map(k => u.searchParams.get(k)).map(x => /^https?:/i.test(x || '') ? parse(x) : null).find(Boolean) : parse(u.search.slice(1)); if (!inner) break; unpacked.push(u.hostname); u = inner;
  }
  const rules = [ANY, ...SITE.filter(([h]) => h.test(u.hostname)).map(x => x[1])], drop = k => rules.some(r => r.test(k));
  // cut pieces out of the text instead of re-writing the rest: other parameters keep their exact spelling
  const name = p => { try { return decodeURIComponent(p.split('=')[0].replace(/\+/g, ' ')); } catch { return p.split('=')[0]; } };
  const sift = q => q.split('&').filter(p => { const k = name(p); if (!drop(k)) return true; removed.push(k); return false; }).join('&');
  if (u.search.length > 1) { const q = sift(u.search.slice(1)); u.search = q ? '?' + q : ''; }
  if (/^#[^/!]*=/.test(u.hash)) { const q = sift(u.hash.slice(1)); u.hash = q ? '#' + q : ''; }
  if (/(^|\.)amazon\./.test(u.hostname)) { const m = u.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?=\/|$)/); if (m && u.pathname !== '/dp/' + m[1]) { removed.push(u.pathname.replace(/^.*\/(?=ref=)/, '').startsWith('ref=') ? 'ref' : 'title'); u.pathname = '/dp/' + m[1]; } }
  if (!u.search && u.href.endsWith('?')) u.search = '';
  return { url: u.href, removed: [...new Set(removed)], unpacked };
}
// Cleans every address in a longer text
export function cleanText(text) { let n = 0, found = 0; const names = new Set(); const out = String(text).replace(/https?:\/\/[^\s<>"']+/g, m => { const tail = m.match(/[.,;:!?)\]]+$/)?.[0] || '', core = tail ? m.slice(0, -tail.length) : m, r = clean(core); if (!r) return m; found++; if (r.removed.length || r.unpacked.length) { n++; r.removed.forEach(x => names.add(x)); return r.url + tail; } return m; }); return { text: out, found, changed: n, removed: [...names] }; }

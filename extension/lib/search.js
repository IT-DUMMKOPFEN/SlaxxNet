// The search box and "sx" in the address bar open the real results page of the chosen search engine
export const ENGINES = {
  google: ['Google', 'https://www.google.com/search?q='], bing: ['Bing', 'https://www.bing.com/search?q='], yahoo: ['Yahoo', 'https://search.yahoo.com/search?p='],
  brave: ['Brave', 'https://search.brave.com/search?q='], qwant: ['Qwant', 'https://www.qwant.com/?q='], duckduckgo: ['DuckDuckGo', 'https://duckduckgo.com/?q='],
  startpage: ['Startpage', 'https://www.startpage.com/sp/search?query='], ecosia: ['Ecosia', 'https://www.ecosia.org/search?q='],
};
export const engine = s => ENGINES[s.engine] || ENGINES.google;
export const searchUrl = (s, q) => engine(s)[1] + encodeURIComponent(q.trim());
// The browser's own default search is "SlaxxNet": a Google address with a mark. This rule sends it to the chosen engine
// before anything leaves the computer. Without the extension the same address is an ordinary Google search.
export const SEARCH_RULE = 900;
export const searchRule = s => ({ id: SEARCH_RULE, priority: 5, action: { type: 'redirect', redirect: { regexSubstitution: engine(s)[1] + '\\1' } },
  condition: { regexFilter: '^https://www\\.google\\.com/search\\?q=([^&]*)&slaxxnet=1', resourceTypes: ['main_frame'] } });
export const applySearch = s => chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [SEARCH_RULE], addRules: [searchRule(s)] });

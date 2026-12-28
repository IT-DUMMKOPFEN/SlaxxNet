// The search box and "sx" in the address bar open the real results page of the chosen search engine
export const ENGINES = {
  google: ['Google', 'https://www.google.com/search?q='], bing: ['Bing', 'https://www.bing.com/search?q='], yahoo: ['Yahoo', 'https://search.yahoo.com/search?p='],
  brave: ['Brave', 'https://search.brave.com/search?q='], qwant: ['Qwant', 'https://www.qwant.com/?q='], duckduckgo: ['DuckDuckGo', 'https://duckduckgo.com/?q='],
  startpage: ['Startpage', 'https://www.startpage.com/sp/search?query='], ecosia: ['Ecosia', 'https://www.ecosia.org/search?q='],
};
export const engine = s => ENGINES[s.engine] || ENGINES.google;
export const searchUrl = (s, q) => engine(s)[1] + encodeURIComponent(q.trim());

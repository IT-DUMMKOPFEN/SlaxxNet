# Part of the Linux start script, $P is the profile. Extensions may only set the default search on macOS and Windows,
# so on Linux "SlaxxNet" is entered here, once. Later changes in the browser's own settings are respected.
F="$P/Default/Preferences"; M="$P/.slaxxnet-search"
T='"default_search_provider_data":{"template_url_data":{"short_name":"SlaxxNet","keyword":"slaxxnet","url":"https://www.google.com/search?q={searchTerms}&slaxxnet=1","favicon_url":"https://www.google.com/favicon.ico","safe_for_autoreplace":false,"input_encodings":["UTF-8"],"id":"0","prepopulate_id":0,"synced_guid":"5a1c0b1e-51a4-4e0c-9b7e-51aa7e0d64c6"}}'
if [ ! -e "$F" ]; then
  # first start: also German and English spell checking, Helium then fetches the word lists itself
  mkdir -p "$P/Default" && printf '{"spellcheck":{"dictionaries":["de","en-US"]},%s}' "$T" > "$F" && : > "$M"
elif [ ! -e "$M" ] && [ ! -L "$P/SingletonLock" ]; then # not while the browser is running, it would write its own version back
  E=$(printf %s "$T" | sed 's/[&|\\]/\\&/g')
  # the same name also occurs in Chromium's list of checksums, where the value is a string: leave that one alone
  O='"default_search_provider_data":\({"[a-z_]*":{\)'
  if grep -q "$O" "$F"; then R="s|$O|$E,\"slaxxnet_former_search\":\\1|"; else R="1s|^{|{$E,|"; fi
  (umask 077; sed "$R" "$F" > "$F.slaxxnet") && grep -q 'slaxxnet=1' "$F.slaxxnet" && mv "$F.slaxxnet" "$F" && : > "$M"
fi

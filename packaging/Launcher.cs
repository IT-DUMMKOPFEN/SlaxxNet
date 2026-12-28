// SlaxxNet.exe for Windows: starts the bundled Helium with the SlaxxNet extension and its own profile
using System; using System.Diagnostics; using System.IO; using System.Linq; using System.Text;
static class Launcher {
  static string Quote(string s) { var b = new StringBuilder("\""); int slashes = 0;
    foreach (char c in s) { if (c == '\\') { slashes++; continue; } b.Append('\\', c == '"' ? slashes * 2 + 1 : slashes); slashes = 0; b.Append(c); }
    return b.Append('\\', slashes * 2).Append('"').ToString(); }
  [STAThread] static int Main(string[] args) {
    string dir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
    string exe = new[] { "helium.exe", "chrome.exe" }.Select(x => Path.Combine(dir, "helium", x)).FirstOrDefault(File.Exists);
    if (exe == null) return 1;
    // the portable version keeps everything next to itself, the installed one uses the same profile as the install script
    string profile = File.Exists(Path.Combine(dir, "portable.txt")) ? Path.Combine(dir, "Profil") : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"IT-Dummkopfen\SlaxxNet-Profil");
    // first start: German and English spell checking, Helium then fetches the word lists itself
    string prefs = Path.Combine(profile, "Default", "Preferences");
    try { if (!File.Exists(prefs)) { Directory.CreateDirectory(Path.GetDirectoryName(prefs)); File.WriteAllText(prefs, "{\"spellcheck\":{\"dictionaries\":[\"de\",\"en-US\"]}}"); } } catch (IOException) { }
    var all = new[] { "--user-data-dir=" + profile, "--load-extension=" + Path.Combine(dir, "extension") }.Concat(args).Select(Quote);
    Process.Start(new ProcessStartInfo(exe, string.Join(" ", all)) { UseShellExecute = false, WorkingDirectory = Path.GetDirectoryName(exe) }); return 0;
  }
}

// SlaxxNet.app for macOS: starts the bundled Helium with the SlaxxNet extension and its own profile
#import <AppKit/AppKit.h>
#include <mach-o/dyld.h>
#include <sys/xattr.h>
#include <limits.h>
#include <pwd.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
// The running program is Helium, so the Dock shows Helium's icon. A custom icon on its bundle, like the one you can
// paste in Finder's info window, changes that and leaves Helium's signature alone. The package already comes with it,
// but "xattr -cr" removes the mark that switches it on.
static int marked(const char *app) { unsigned char info[32] = {0}; return getxattr(app, XATTR_FINDERINFO_NAME, info, sizeof info, 0, 0) == 32 && (info[8] & 0x04); }
static int dress(const char *app, const char *icns) { @autoreleasepool {
  NSImage *i = [[NSImage alloc] initWithContentsOfFile:@(icns)]; return i && [NSWorkspace.sharedWorkspace setIcon:i forFile:@(app) options:0] && marked(app); } }
int main(int argc, char **argv) {
  char raw[PATH_MAX], dir[PATH_MAX], bin[PATH_MAX + 64], prof[PATH_MAX + 64], ext[PATH_MAX + 64]; uint32_t n = sizeof raw;
  if (_NSGetExecutablePath(raw, &n) || !realpath(raw, dir)) return 1;
  for (int i = 0; i < 2; i++) { char *s = strrchr(dir, '/'); if (!s) return 1; *s = 0; } // …/SlaxxNet.app/Contents
  char app[PATH_MAX + 64], icns[PATH_MAX + 64]; snprintf(app, sizeof app, "%s/Helpers/Helium.app", dir); snprintf(icns, sizeof icns, "%s/Resources/slaxxnet.icns", dir);
  if (argc == 2 && !strcmp(argv[1], "--slaxxnet-dress")) return !dress(app, icns); // used while building
  if (!marked(app)) dress(app, icns); // may fail on a read-only disk, then only the icon is missing
  const char *home = getenv("HOME"); if (!home || !*home) { struct passwd *p = getpwuid(getuid()); if (!p) return 1; home = p->pw_dir; }
  snprintf(bin, sizeof bin, "%s/Helpers/Helium.app/Contents/MacOS/Helium", dir);
  snprintf(ext, sizeof ext, "--load-extension=%s/Resources/extension", dir);
  snprintf(prof, sizeof prof, "--user-data-dir=%s/Library/Application Support/SlaxxNet", home);
  char **a = calloc((size_t)argc + 3, sizeof *a); if (!a) return 1; int k = 0;
  a[k++] = bin; a[k++] = prof; a[k++] = ext;
  for (int i = 1; i < argc; i++) if (strncmp(argv[i], "-psn_", 5)) a[k++] = argv[i]; // later options win, so tests can use another profile
  execv(bin, a); perror("SlaxxNet"); return 1;
}

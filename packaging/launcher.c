// SlaxxNet.app for macOS: starts the bundled Helium with the SlaxxNet extension and its own profile
#include <mach-o/dyld.h>
#include <limits.h>
#include <pwd.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
int main(int argc, char **argv) {
  char raw[PATH_MAX], dir[PATH_MAX], bin[PATH_MAX + 64], prof[PATH_MAX + 64], ext[PATH_MAX + 64]; uint32_t n = sizeof raw;
  if (_NSGetExecutablePath(raw, &n) || !realpath(raw, dir)) return 1;
  for (int i = 0; i < 2; i++) { char *s = strrchr(dir, '/'); if (!s) return 1; *s = 0; } // …/SlaxxNet.app/Contents
  const char *home = getenv("HOME"); if (!home || !*home) { struct passwd *p = getpwuid(getuid()); if (!p) return 1; home = p->pw_dir; }
  snprintf(bin, sizeof bin, "%s/Helpers/Helium.app/Contents/MacOS/Helium", dir);
  snprintf(ext, sizeof ext, "--load-extension=%s/Resources/extension", dir);
  snprintf(prof, sizeof prof, "--user-data-dir=%s/Library/Application Support/SlaxxNet", home);
  char **a = calloc((size_t)argc + 3, sizeof *a); if (!a) return 1; int k = 0;
  a[k++] = bin; a[k++] = prof; a[k++] = ext;
  for (int i = 1; i < argc; i++) if (strncmp(argv[i], "-psn_", 5)) a[k++] = argv[i]; // later options win, so tests can use another profile
  execv(bin, a); perror("SlaxxNet"); return 1;
}

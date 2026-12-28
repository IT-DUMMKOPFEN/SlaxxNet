// Which icon does macOS show for the running browser? usage: icon <SlaxxNet.app> <picture of the screen>
import AppKit
let app = CommandLine.arguments[1], helium = app + "/Contents/Helpers/Helium.app"
func pixels(_ i: NSImage) -> [Double] {
  let n = 64, b = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: n, pixelsHigh: n, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: n * 4, bitsPerPixel: 32)!
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: b); i.draw(in: NSRect(x: 0, y: 0, width: n, height: n)); NSGraphicsContext.current?.flushGraphics()
  return (0..<n * n * 4).map { Double(b.bitmapData![$0]) }
}
func apart(_ a: NSImage, _ b: NSImage) -> Double { let x = pixels(a), y = pixels(b); return zip(x, y).map { abs($0 - $1) }.reduce(0, +) / Double(x.count) }
let ours = NSImage(contentsOfFile: app + "/Contents/Resources/slaxxnet.icns")!
RunLoop.current.run(until: Date(timeIntervalSinceNow: 4))
let running = NSWorkspace.shared.runningApplications.filter { $0.bundleURL?.path == helium }
let file = apart(ours, NSWorkspace.shared.icon(forFile: helium)), dock = running.first?.icon.map { apart(ours, $0) } ?? 999
let shot = Process(); shot.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture"); shot.arguments = ["-x", CommandLine.arguments[2]]; try? shot.run(); shot.waitUntilExit()
print("icon: running", running.map { $0.localizedName ?? "?" }, "difference to SlaxxNet: bundle", file, "running app", dock)
exit(file < 12 && dock < 12 ? 0 : 1)

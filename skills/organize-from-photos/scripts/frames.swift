// The sharpest picture of each short stretch of a video, for Macs without ffmpeg: swift frames.swift VIDEO FOLDER NAME RATE MOST
import AVFoundation
import ImageIO
import Foundation
let a = CommandLine.arguments, rate = Double(a[4])!, most = Int(a[5])!
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1])), total = CMTimeGetSeconds(asset.duration), n = Int(total * rate)
func maker(_ size: CGSize?, _ tolerance: Double) -> AVAssetImageGenerator {
  let g = AVAssetImageGenerator(asset: asset); g.appliesPreferredTrackTransform = true
  g.requestedTimeToleranceBefore = CMTime(seconds: tolerance, preferredTimescale: 6000); g.requestedTimeToleranceAfter = g.requestedTimeToleranceBefore
  if let s = size { g.maximumSize = s }; return g
}
let small = maker(CGSize(width: 480, height: 480), 0.01), big = maker(nil, 0.01), W = 270, H = 480
func sharp(_ t: Double) -> Double {
  guard let c = try? small.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 6000), actualTime: nil) else { return -1 }
  var g = [UInt8](repeating: 0, count: W * H); let x = CGContext(data: &g, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  x.draw(c, in: CGRect(x: 0, y: 0, width: W, height: H)); var s = 0
  for y in stride(from: 1, to: H - 1, by: 1) { for k in stride(from: 1, to: W - 1, by: 1) { let i = y * W + k; s += abs(4 * Int(g[i]) - Int(g[i - 1]) - Int(g[i + 1]) - Int(g[i - W]) - Int(g[i + W])) } }
  return Double(s)
}
if n < 1 { FileHandle.standardError.write("no pictures in this video\n".data(using: .utf8)!); exit(1) }
let step = max(Int((0.6 * rate).rounded()), Int((Double(n) / Double(most)).rounded(.up))); var i = 0
while i < n {
  var best = -1.0, at = i; for j in i..<min(n, i + step) { let v = autoreleasepool { sharp(Double(j) / rate) }; if v > best { best = v; at = j } }
  autoreleasepool { let t = Double(at) / rate; if best >= 0, let c = try? big.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 6000), actualTime: nil) {
    let u = URL(fileURLWithPath: a[2] + "/video-" + a[3] + "-" + String(format: "%07d", Int((t * 1000).rounded())) + ".jpg")
    if let d = CGImageDestinationCreateWithURL(u as CFURL, "public.jpeg" as CFString, 1, nil) { CGImageDestinationAddImage(d, c, [kCGImageDestinationLossyCompressionQuality: 0.93] as CFDictionary); CGImageDestinationFinalize(d) } } }
  i += step
}

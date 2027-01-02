// swift capital/tools/proofs.swift paths.txt outDir [columns rows cellPixels cellHeight]  (macOS, paths relative to cwd)
import AppKit
import ImageIO
let a=CommandLine.arguments
guard a.count>=3 else {print("Expected newline-delimited paths and output directory");exit(2)}
let paths=try String(contentsOfFile:a[1],encoding:.utf8).split(separator:"\n").map(String.init)
let out=URL(fileURLWithPath:a[2])
try FileManager.default.createDirectory(at:out,withIntermediateDirectories:true)
let dims=a.dropFirst(3).compactMap{Int($0)}
let c=dims.count>0 ? dims[0]:6, r=dims.count>1 ? dims[1]:6, s=dims.count>2 ? dims[2]:158
guard c>0,r>0,s>=48,!paths.isEmpty else {exit(2)}
var failures=0
for base in stride(from:0,to:paths.count,by:c*r) {
  try autoreleasepool {
    let rowH=dims.count>3 ? max(48,dims[3]):s
    let rows=min(r,(paths.count-base+c-1)/c)
    let bmp=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:c*s,pixelsHigh:rows*rowH,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:bmp)
    NSColor.darkGray.setFill()
    NSRect(x:0,y:0,width:c*s,height:rows*rowH).fill()
    for j in base..<min(base+c*r,paths.count) {
      let x=(j-base)%c*s,y=(rows-1-(j-base)/c)*rowH
      let opts=[kCGImageSourceCreateThumbnailFromImageAlways:true,kCGImageSourceThumbnailMaxPixelSize:s-2,kCGImageSourceCreateThumbnailWithTransform:true] as CFDictionary
      guard let src=CGImageSourceCreateWithURL(URL(fileURLWithPath:paths[j]) as CFURL,nil),let im=CGImageSourceCreateThumbnailAtIndex(src,0,opts) else {failures+=1;if failures<=20 {print(paths[j])};continue}
      let scale=min(CGFloat(s-2)/CGFloat(im.width),CGFloat(rowH-16)/CGFloat(im.height)),w=CGFloat(im.width)*scale,h=CGFloat(im.height)*scale
      NSGraphicsContext.current!.cgContext.draw(im,in:CGRect(x:CGFloat(x)+(CGFloat(s)-w)/2,y:CGFloat(y)+15+(CGFloat(rowH-16)-h)/2,width:w,height:h))
      let label=ProcessInfo.processInfo.environment["BLIND"]=="1" ? String(j+1) : dims.count>3 ? URL(fileURLWithPath:paths[j]).deletingPathExtension().lastPathComponent+"    "+URL(fileURLWithPath:paths[j]).deletingLastPathComponent().deletingLastPathComponent().lastPathComponent:String(j+1)
      label.draw(at:NSPoint(x:x+3,y:y),withAttributes:[.foregroundColor:NSColor.white,.font:NSFont.boldSystemFont(ofSize:13)])
    }
    NSGraphicsContext.restoreGraphicsState()
    try bmp.representation(using:.jpeg,properties:[.compressionFactor:0.85])!.write(to:out.appendingPathComponent("proof-\(base+1).jpg"))
  }
}
print("\(paths.count) inputs, \(failures) failed")
if failures>0 {exit(1)}

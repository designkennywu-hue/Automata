// Bake an embedded glTF material to the engine's four 512px texture strips.
// Missing channels receive a flat tangent normal and uniform roughness.
import Foundation
import CoreGraphics
import ImageIO
let a = CommandLine.arguments
guard a.count == 5 else { exit(2) }
let side = 512, stride = side * 4, space = CGColorSpaceCreateDeviceRGB()
func raster(_ path: String) -> [UInt8]? {
    if path == "-" { return nil }
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath:path) as CFURL,nil),
          let img = CGImageSourceCreateImageAtIndex(src,0,nil) else { exit(3) }
    var p = [UInt8](repeating:0,count:stride*side)
    p.withUnsafeMutableBytes { mem in
        let ctx = CGContext(data:mem.baseAddress,width:side,height:side,bitsPerComponent:8,bytesPerRow:stride,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.interpolationQuality = .high
        ctx.draw(img,in:CGRect(x:0,y:0,width:side,height:side))
    }
    return p
}
let colour = raster(a[1])!, normal = raster(a[2]), mr = raster(a[3])
var out = [UInt8](repeating:255,count:stride*side*4)
for i in 0..<(side*side) {
    let p = i*4, o = (i/side)*stride*4 + (i%side)*4
    for j in 0...2 {
        out[o+j] = colour[p+j]
        out[o+stride+j] = normal?[p] ?? 128
        out[o+stride*2+j] = normal?[p+1] ?? 128
        out[o+stride*3+j] = mr?[p+1] ?? 200
    }
}
let data = CGDataProvider(data:Data(out) as CFData)!
let image = CGImage(width:side*4,height:side,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:stride*4,space:space,bitmapInfo:CGBitmapInfo(rawValue:CGImageAlphaInfo.noneSkipLast.rawValue),provider:data,decode:nil,shouldInterpolate:true,intent:.defaultIntent)!
let target = CGImageDestinationCreateWithURL(URL(fileURLWithPath:a[4]) as CFURL,"public.jpeg" as CFString,1,nil)!
CGImageDestinationAddImage(target,image,[kCGImageDestinationLossyCompressionQuality:0.95] as CFDictionary)
if !CGImageDestinationFinalize(target) {exit(4)}

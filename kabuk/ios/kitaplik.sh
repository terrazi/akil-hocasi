#!/bin/bash
# Programın bağlandığı kitaplıklar iOS 15.4'te de var mı? Yeni Xcode, yalnız iOS 26'da bulunan Swift kitaplıklarına bağlayabiliyor (libswiftWebKit, 26.12): eski iPhone'da program hiç açılmaz.
L=$(xcrun otool -L "$1" | tail -n +2); echo "$L"
K=$(echo "$L" | grep "/usr/lib/swift/" | grep -v "weak" | grep -Ev "libswift(Core|Foundation|CoreFoundation|CoreGraphics|CoreImage|CoreMedia|CoreAudio|CoreMIDI|CoreData|CoreLocation|CloudKit|Contacts|Darwin|Dispatch|FileProvider|Intents|Metal|MetalKit|ModelIO|ObjectiveC|QuartzCore|SceneKit|SpriteKit|UIKit|UniformTypeIdentifiers|AVFoundation|GLKit|GameplayKit|MediaPlayer|NaturalLanguage|Network|OSLog|PassKit|Photos|Vision|WatchKit|_Concurrency|os|simd|vImage|Accelerate|ARKit)\.dylib" || true)
if [ -n "$K" ]; then echo "::error title=iPhone kitaplık::eski iOS'ta olmayan bağ: $K"; exit 1; fi
echo "::notice title=iPhone kitaplık::$(echo "$L" | awk '{print $1}' | xargs -n1 basename | tr '\n' ' ')"

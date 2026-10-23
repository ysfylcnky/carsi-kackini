// Expo'nun varsayılan Metro ayarı + .glb modelleri varlık (asset) olarak paketlenir.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb');

// three tek kopya olsun: `import` three.module.js'e, `require` three.cjs'e gidiyordu. R3F native
// three.cjs'i require edip TextureLoader'ı React Native için yamalıyor; bizim import'lar da aynı
// kopyayı (three.cjs) alsın, yoksa yamasız TextureLoader `document` arar ve çöker.
const threeCjs = require.resolve('three');
config.resolver.resolveRequest = (context, moduleName, platform) =>
  moduleName === 'three' ? { type: 'sourceFile', filePath: threeCjs } : context.resolveRequest(context, moduleName, platform);

module.exports = config;

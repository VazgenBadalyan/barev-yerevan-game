// The bands of a tabby cat, for animalFur.js: 1 on a band, 0 between them. Brindled dogs have
// their own fine stripes there.
// "along" runs along the body as its maker wants it (0..1), zone is told in animalFur.js,
// big, small and tuft are clouds of about 14 cm, 4 cm and 1 cm.
//
// There are 17 bands on the way from 0 to 1. The body (tools/animals/cats.mjs) leads them:
// rings on tail and legs, bows over the flanks, lines from the forehead over the crown and
// from the eye across the cheek. Here they get ragged, thin out and break into spots, and
// the dark line of the back is added.
export const stripesGLSL = /* glsl */ `
  float furBands(vec3 at,vec4 zone,float along,float big,float small,float tuft){
    // Metres in one pixel: far away the bands melt into their mean, so nothing flickers.
    float px=length(fwidth(at));
    float wave=along*17.+(big-.5)*.6+(small-.5)*.55;
    float s=sin(wave*6.28318)+(tuft-.5)*.5;
    // Where the cloud is thin the band is torn; near the back the bands are broad and whole.
    float whole=(beastCloud(at*(7.6/max(.09,beast6.w))+beast5.x*47.)-.5)*1.9+zone.x*.5;
    float band=mix(smoothstep(-.25,.95,s-.32+whole),.34,smoothstep(.22,.60,px*36.));
    // None on the muzzle, the bridge of the nose and the pale belly.
    band*=(1.-smoothstep(.72,.93,zone.w))*(1.-smoothstep(.80,.93,zone.z));
    return max(band,smoothstep(.82,.97,zone.x+(tuft-.5)*.08)*.85);
  }`

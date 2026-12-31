// The website imports only nearby stretches. The standalone builder in
// tools/pack.mjs inlines these imports for play without a connection.
export const files = import.meta.glob('../streets/*.js')

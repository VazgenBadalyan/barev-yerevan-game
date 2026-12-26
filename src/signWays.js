// The ways to sign in, for the game and for the page of a message.
// Apps that show a page inside themselves lose the game when another window opens, and
// Google does not let anybody sign in there.
export const insideApp = (agent) => /FBAN|FBAV|Instagram|LinkedInApp|musical_ly|TikTok|; wv\)/.test(agent) || (/iPhone|iPad/.test(agent) && !/Safari\//.test(agent))
export const signIcons = {
  google:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24s.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>',
  telegram:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#29a9ea"/><path fill="#fff" d="M10.900 23.700c7-3 11.700-5.100 14-6 6.700-2.800 8-3.300 9-3.300.2 0 .7 0 1 .3.2.2.3.5.3.7v.9c-.4 3.800-1.900 13-2.700 17.200-.3 1.800-1 2.400-1.600 2.500-1.400.1-2.400-.9-3.800-1.800-2.100-1.400-3.300-2.200-5.300-3.600-2.400-1.500-.8-2.400.5-3.800.3-.4 6.400-5.900 6.500-6.400 0-.1 0-.3-.1-.4-.2-.1-.4-.1-.5-.1-.2.100-3.700 2.400-10.500 7-1 .7-1.900 1-2.700 1-.9 0-2.600-.5-3.900-.9-1.600-.5-2.800-.8-2.700-1.700.1-.5.7-1 1.900-1.600z"/></svg>',
}
export const signNames = { google: 'Google', telegram: 'Telegram' }

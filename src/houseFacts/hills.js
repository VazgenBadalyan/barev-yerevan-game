// What the houses of the hills: Nork, Kond, Noragyugh, Sari Tagh really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
import { quarterDesign, quarterSkin, rust } from '../types/lowQuarter.js'

// Private houses whose old front looked too new: large clean blocks, pink and
// cream, a cornice. On the photos of these quarters (Commons: Kond in Yerevan
// 1 to 4, Old Nork neighborhood 01 to 06, 8th & 9th lines, Saritagh 0663 to
// 0666) the lanes look the way src/types/lowQuarter.js draws them, so they only
// get the type here. The lists are the numbers in order, each as the step from
// the one before, in base 36: old quarter or hill, one floor or more, a roof of
// tin or a flat one. ideas/run/tmp/hills/facts.mjs writes them.
// lists
const lanes = {
  oldLowTin:
    '70lzms rdqt3 9 2 9 2 1 1 6 1 1 29fq 2 3 1 1 2 1 4 1 3 1 2 2 4 1 1 1 2 1 1 2 th 2 1 2 8 4g7 9 1 3 2 2 2 2 2 4 5 ' +
    '1wnrs 1hkp3m 2jxd 1 1gibo 3 2 1 6 5 4 1 265e bym 4 2 2 2 2 2 3ro 1 5 2zrry 1 1 1 1 1 1 2 2xtufj 1 1 1 171nte ' +
    '6v4ia 1 1 2m7bka 7 n 2 4 2 4 2 b5x3 3 2 2 2 2 2 2 6 2 2 2 2 2 2 2 2 2 2 2 1 4 1 1 r7o 1 3 1 1 1 2 2 5 1 2 2 2 2 ' +
    '2 2 2 1 1 2 4 2 1 1 1 2 1 2 1 5 2 2 4 2 2 1 2 1 1hp8jt 1u9ub0 1 1 4 2 1 a 3 3 6 2 2 1 1 1 1 2 1 1 9 3 2 2 4 1 5 ' +
    '1 1 c 2 1 1 3 3 13l0 1 5 2 2 a 1 3 2 2 2 1 2 1 2 7 1 1 1 2 1 1 1 1 2 1 1 2 3 1 2 5 1 2 4 1 1 4 2 1 1 1 1 1 1 1 3 ' +
    '2 1 1 2 2 2 1 1 1 3 7 1 1 1 1 3 1 1 2 j 1 2 1 1 2 1 1 2 1 1 2 7 1 1xny 1 1 pqi 6 d 1 1 1 3 1 2 2 3 1 1 1 1 1 2 2 ' +
    '1 2 1 3 1 1 5 1 1 1 1 5 2 1 1 1 4 1 3 4 2 7 2 3 3 1 1 3 1 1 1 2 3 2 2 1 1 1 1 2 2 1 1 c 2 1 5 2 1 1 8 1 1 8 6 9 ' +
    '3 4 7 5 1 6 1 2 a 4 2 1 1 2 6 z6s7 1 3 2 1 1 1 2 1 1 1 1 5 2 5 3 1 3 1 1 9 2 2 6 2 33os 5 1 1 1 1 1 2 1 3 6 2 2 ' +
    '3 1 3 6 1 2 1 1 1 2 1 1 1 2 3 1 1 1 3 1 6 1 1 1 1 2 1 4 5 3 2 2 1 2 4 1 1 3 1 1 5 2 2 2 1 1 1 1 2 1 1 4 1 1 1 3 ' +
    '1 3 3 3 2 4 4 7 3 6 4 3 2 7 2 2 2 2 2 1 3 2 1 3 1 3 1 2 1 2 1 1 5 1 1 7 2 2 1 1 2 3 2 1 386q 5 8 2 7 4 3 1 7 4 2 ' +
    '7 1 7 1 1 1 1 9 3 2 2 1 1 4 4 6 1 2 2 2 1 1 2 3 4 1 1 1 3 2 4 1 1 1 1 1 5 1 3 1 1 3 1 2 5 1 4 2 5 7 2 1 2 1 8 3 ' +
    '1 1 4 3 1 4 1 1 3 2 2 2 1 2 1 1 1 1 1 2 b 4 1 e 1 1 18 1 1 4 2 2 6 e ',
  oldLowFlat:
    '7mw24w iq6 e 2 2 2 s 3vz b ec 3l5v 6 3 ga 25z 5 6 2 8 9qkxa 2 a 2 1kc 2 3lc 8 3hn 2sx a 2 60i 4 9pc 3xj 5 clg6s ' +
    '84pn5q b5xn r8p 2c1te 39n15g c 13m0 15 2r 2neh 2d o h f r 18 z6tx e 33p0 2s 4 1 1 13 1p c g3 37sb b r 3 6 10 1x ' +
    '6 2 4 1 p 26 1 r ',
  oldTallTin:
    '70lzmh 1 1 1 3 1 3 2 1 3 1 rdqsu 1 c 4 1 2 a 1 29fs 5 9 a 2 1 6 tq 6 4gb 4 6 3 6 4 2 7 1wnrs 1hkp3h 3 2jx7 1gbjq ' +
    '1 1 1 1 6s0 1 2 1 l 281s 24h 1 1 7xn 4 2 2 2 2 2 3rx 2 6 1 2 bdx 5pq 1 2zanw 2xtufw 171nt6 1 5 6v4ia 2m7blb 7 2 ' +
    '2 b5x4 2 2 2 2 2 8 2 2 2 2 4 2 2 2 2 2 3 1 1 r7p 1 b 2 a 2 2 2 2 4 3 1 2 5 3 3 1 1 1 2 2 2 4 2 3 3bz2v5 d 3 2 2 ' +
    '4 c g a 4 6 2 8 2 13l6 2 2 1 p g c a 5 d 6 a 18 4 4 e 1xoa pqu 2 a 8 8 o 2 2 2 2 8 k o 6 2 e u a i 4 2 2 z6sk 1 ' +
    '7 i i 2 33pc 4 4 g 2 4 c 6 4 a 4 4 e 6 a m 6 3 7 6 q 3 1 6 7 3 e c 6 e 387c 14 18 e 1 r 6 s 2 f 5 6 3 7 2 2 1 8 ' +
    '1 4 1w 8 1 1 1 3 6 7 ',
  oldTallFlat:
    '70lzmp m9x2a 1 pl 1 1 3 4qd 4 ipp 3 1 1 2 b x 1 3vs 1 1 1 5 2 5 3 3 3 2 c dm 2 2 3k49 1 1 10v h 1 3 3 1 5 1 b g1 ' +
    '1 1 1 1 3 1 1 1 5 3 1 1 1 25b 4 2 4 2 5 5 2 1 2 1 p 1cl c d 1 2 7 20x 4za0x l 29gg u5 1 4g8 4osps 2 2 1 1 1 1 1 ' +
    '1 1 1 2 2 1k7 1 1 1 2 2 1 1 3la 2 1 1 4 1 1 3he 5 2 2 2sx 1 4 3 2 1 60c 2 1 2 1 1 19m 1 45i 1 2 4a1 1 1 3 7 1 1 ' +
    '2 1 1 1 1 1 3x3 3 2 q2 e2w cl1ds 2 inyxt 6 1enyr jmhf1 1 2owu 3sf 3gv97y 3kee31 2c1th 1 1 39o4tz 24 1xnv pt5 c k ' +
    'e z6v6 c 33qq 3c 38c8 2y 2 1y a ',
  hillLowTin:
    '2wbniy b 8 3bx4p9 1 1 1yidq d5oyj d 1ptvc hbg 3 3 2jab b 2 6 2 1 3 1 2 1 1 b 1 1 1 1 1 1 1 2 2 1 1 2 1 1 2 2 ' +
    '5s4pw 11q9h 1jt 4x7o2 1 9wp8n 3c11 1 4 s3nc fx2q 1 1 1 2 2 2 3 1 1 25qui 2 3 4vdxp 19x 42yi 2qz qbmg 359qj 1 1yb ' +
    '8 1 1 3 1 9 3 1 1 2 1 2 2 1 1 1 1 1 1 3 2 1 8 3n9o 2 1 2 1 1 2 2 8 2 6 2 1 1 2 7l0 1 1 2 1 3 1 1 1 1 1 1 1 1 1 3 ' +
    '1 1 1 1 a 1 1 c 2cr 7 2 2 1 2 1 3 3 2 2 1 1 1 7 1 1 1 1 2 4 4 2 1 1 c91w 1 k57o g g 1 2 1 1 1 ao6u 5 6 2 1 a 4 ' +
    '4htx0 2 1 2 4 5je 1 3yxy 2j9 5 2 1 5 2 va 2 4879 rnt8 1 ie5i 42a6 3 3 14f i 9wz 7 due0 2u6rh 33a6n ux 2 ugsw 1 2 ' +
    'nzmo n438 3 1 60e 2 1 495 rr1f 1u1m3 1 iaf79 2 3 4 42tjb kjm0 3hihi 3 aaji 2 2 2 d 2 2 4 2 6yat ted 30rwy al4td ' +
    '1 7 1 1 1 1 4 1 1 5 1 1 1 2 1 1 1 2 1 1 1 1 1 1 1 1 1 1 4 b 6 4 4upzs 6 s 2 1 1 1 1 1 1 3 2 1 1 e 6 w 5jdnz ' +
    '9zkqv mnflf l7rb2 7yi 6 11avw 1vtp 1 2dh51 3 a gp2 2c9dk 1 2nyjf dyt 2 j6da 3 1 3 9 1 2 1 8 qi4y9 3 gke 3 2 7 1 ' +
    '5 1 2 1ag 1 1 8 3mt 7 1 4 3p88o 4 2 1 2 2 8 14h19 svf95 21pl6 36g 2jare 1 o4 brifr 1 1 1 1 2 1 1 1 1k4hc 2tuvh 1 ' +
    '1 3 2stct 5 2 1 1 4uuk 3z5 1 1 1 1 1 2 1 1 1 2 1 3 1 2 4 1 1 2 2 2 1 1 1hfgw 7m3iq rdftb 8 1 2 1 qmp 2 7 6 6 1 3 ' +
    'a 1 1 3 1 1 1 4 5ce3z 1 5 3r5zu 161kcv jy4 2 1 1 1 1 ebm6 2 1 3 1 1nwcv 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 2 1 1 1 ' +
    '2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 3 2 1 1 1 1 1 1 1 3 1 1 1 1 66p 1 1 1 3vc ' +
    '1 1 9 1 3 4 2 1 kmft 3 4 1 4 4 1 2 1 2 2 1 5 2 5 24m97 4 4 fo3 3m7c2 2 1 1 1 2 1 1 1 ii0 4 1 1 1 2 1 2 2 2 1 3 2 ' +
    '5 1 1 1 1 2 5 g 4 1 o 4 1 1 3 1 2 2 fe1s 1 3 1 1 1 1 2 2 1 1 1 5zh 2 1 1 1 7 2 2 2 2 8 6gy8 b 1 2 t 1 1 1 1 1 1 ' +
    '1 2 1 1 1 1 1 1 1 1 i tx8g 1 1 1 1 3 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 ' +
    '1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 4 1 1 2 2 1 2 2 4 1 2 2 1 4 2 1 1 1 1 1 1 1 1 1 1 4 1 2 2 1 ' +
    '2 1 1 1 2 1 1 1 1 1ihuk 1 1 1 1 2 5 1 7 1 4 1 1 1 1 1 1 1 1 1 1 1 1 2 2 4 3 1 2 1 1 4 2 41pu 1 1 1 1 1 5 1 1 2 1 ' +
    '1 2 1 1 1 3 1 4 1 1 1 1 1 2 2 2 1 3 1 2 1 1 1 2 6 2 2 1 1 1 1 1 1 1 1 1 1 2 2 1 1 2 1 1 1 2 2 1 1 1 1 3 1 3 2 1 ' +
    '1 1 1 2 4 3 1 1 1 1tqp1 1 2 1 2 1 1 1 1 1 1 1 3 10xrn 5 1 2 2 1 1 5 4 1 1 3 3l5ka 3 1 5 1 1 1wex5 2 1 1 2 1 3 1 ' +
    '2 3 2 1 3 1 1 2 6 1 1 3 1 d1gt upayl 1 5ova5 1 1 2 1 8ha1s 5xzew 5yz 2a3sqh 1 pznm9 8kz 8a9vp td2yl 3 6m7qz ' +
    'a0uuv 2 1 1 1 1 1 6 1 1 3 1 1 1 8otl6 wv25y cs6l9 3 1srqev ',
  hillLowFlat:
    '2vsllk 3fugtm cj570 1 1 zmi2 bixry 3n38 4 2 awp22 2 9f 4 1 2cn 2 1 a 1 2 1 2 7l2qk qeb6 2 2v9ok 1 1 1ln 2 3 3 ' +
    'lv6 d 1 kg 3c7 1 zr 1 1 1 2 b 4 1 3qlj 6 1zq 8 2 1 1 2 3 3 e 2 2 6 3 3 3 1 2 1 1 2 2 4 4 4 2hc h 4 2 4 2 1 1 1 2 ' +
    '4 6 2 3 3 2 1 1 2 1c6 4 2 2 c 4 2 2 6 8 4 2 1 1 2 2 2 2 2 8 1 3 6 1fc 3 5 6 6 4 3 1 1 2 1 6 4 254 2 1 1 2 2 5 1 ' +
    '1 1 3 1 1 1 2 6 2 1 1 au 1 1 3 593k 4 1 c 5 3nar 1 l 2 1 3 1 1 2 2 2 8 2 2 3 1 2 2ng 2 2 5 2 1 4 2 6 2 2 a 2 2 1 ' +
    '2 2 3 2 2 5 2 5 2 2 1 6 5 2 8 2 1 2 4 3 h 2 1 2 2 2 2 1 2 4 1 2 2u9 4 2 5 1 1 2 2 6 4 1 1 1 d 4 1 2 1 1 1 4 1x1 ' +
    '2eg weao 2 fgp7 4 2 4h8gx 14nco 1 1 1 3 1 1 1 1 1 2 1 2 c7cp 1 1 1 1 bx0 1 16ox a8v2 1w2pw 1 iql 2ro 2 vg 1 uvcr ' +
    '344 445vn 4 2 1 1 ri 2 1 1 1 1 1 4 mz 2 1 1 c0 2vka 5ql9z 1saic f9a5s 2 7g6is 3gt6 4 44c 8 exdf 1 cr6 2 3 1 g ' +
    'gmn 6w3j bcuwf 1l65o gzl8 1d kdogx 17vevo zjpjs 27fz 4rflt 60dt5 h5t1y 116ay8 wvkqw 2 6 1 1d1cso n l 3 9 1 2pisz ' +
    'fo9 2 2 2 1 3 3 1 29ms4 3 1 1 3 2 2 2 2 2 8 4 2 a 5 1 3 1 2 1 1 1 1 4fai n64 4 2 1 5 4 533c 98m 7 1f 9m0 2k k ' +
    'dh4g 1 1 2 6 9 1 e a 8 8 oxao 4 o m8fg tpzi 3 2 4 2 3 2 2 a 2 2 3uf3q 6 2 2 1 7 mt3e d 5hkhq j 1 6 2 1 mznb4 ' +
    '1dh31w 3x416x 2qc8ar kbu62 ',
  hillTallTin:
    '7wg4x q137p 19bxp9 kz2du 1 a d h 31vbf 1e 118p1 4 1hu0sk 1or13g 2qnd 2 3h 4n4ug n94d 1rdl5 3 1 2 1 2 4 1 8 1 4 1 ' +
    '1 1 2 164gx 3zjgv 863ws 2 1 8 1ptty 1d 6 2 hbb 4 3 1 1 1 1 2 2 2 2j9w 1 1 6 1 4 2 2 1 1 1 1 6 g b a 9262 4 2 ' +
    '5j2jm 8 11pra 4i ce 4snmv 4llt 1 1 1 2 1 1 1 2 1 1 3 9wp8e 1 1 7 vf2y lg fx2x 2 2 2 1 25qug 3 1fuxi 3fjd7 gc ac ' +
    'r 20 os 42de 2 1 2qu 1 1 2 qbmg 1 2stzq cfqq 3 1 1 1yn h 2 9 2 3naf 5 7le f 1 6 4 3 9 2cm m c 8 1 2 1 6 3 1 c822 ' +
    'k67w a d 1 2 1 ao7g b 1 18nrz 2 39657 1 44ha 2 1 ehkq 1 2 1 1 2 1 1 13ya7 2 1 9 2 14b 2 1 1 2 1 1 6 20f 7wo 1 1 ' +
    '1 3815g 45a3q 13rhc 4t2 25jnz fsti 8209v a8ujh 2 9 42tjc 8n6 3 1 jhxr t12 tjyx 2nyil 2 2 2bha 5 5 1 2em 1 b 2 ' +
    '32cy 4u9t b 1 2 2 2 2 8 6yaz te8 29kt3 1 r73w 2 1 1hzq 1 2 1 5 1 1 1 1 2 1 1 8lnp 2 1 ab15f 1 1 1 1 8 4 1 1 1 5 ' +
    '5 c 1 1 2 1 1 1 1 1 1 1 1 1 2 2 1 4 1 4uq0b 1 2 3 2 1 3 2 b 3 5 3 a 4 m 1 2 1 1 2 2 1 5 8 5jdnk 6 9zkqa 1 1 2 1 ' +
    '2 1 1 1 2 1 1 5 cpmup et3es 6yp2t 9drk3 1 b 7y7 6 cn 136cy 1 3 2dh4z 3 e gp4 4bz 2c518 1 1 1 1 1 1 2nyjg 1 2 1 2 ' +
    '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 5 1 2 5 1 1 1 1 1 1 3 7 dwr 1 2 1 1 1 2 2 9 2 j6d4 1 3 3 1 4 1 7 ' +
    '4 1 pq3je d9xu erh7 1 gkc 1 1 2 1 2 2 1 1 1 1 1 3 1 1 1 3 1ae 1 1 4 1 2 1 1 1 2 1 1 3mr 1 2 1 1 3 1 1 3p88i 1 1 ' +
    '1 1 1 1 3 1 2 3 2 2 2 1 1 1 1 2 1 5bo tb6w b0io 6yv2g c34o 1 1 fgxll 2b9r 1zfkn 41sly 3 2 3 2 1kkgl h540 2 2 1 1 ' +
    '1 3 36c 1 1 1 1 1 1ogni uu3r 1 4 3 1 1 1 ny 1 2 l8sr 1 1 3 1bb8p 2 9urqo 1 1kb50 2tuve 1o5 2srou 2 1 1 1 4uub 8 ' +
    '3z7 2 1 7 e 1 5 2 2 93izs rdft9 2 4 3 qmq c 6 f 2 5ce4b 3r5zz 165x5x airf 9 1 1 1 1 3 1 1nwcl o 11 67d 3ve 1 1 2 ' +
    '1 1 1 3 1 2 1 1 2 kmfw 1 2 1 1 4 1 2 1 1 3 3 2 3 1 1 1 2 2 1 1 1 2 24m98 5 3mn07 5 ii2 a a 1 2 2 1 1 7 3 1 1 5 1 ' +
    '1 1 1 1 1 1 1 1 1 1 2 1 1 f a 2 1 1 4 1 3 2 2 fe1q 4 6 k 3 5z1 5 3 1 1 2 2 2 4 1 5 2 6gza c d 5 5 7b1 2 8 7 1 ' +
    'tpx7 h 3 p 16 4 2 j 1 1 3 2 3 5 6 1ihuo 2 1 1 1 3 1 2 1 1 3 1 1 e 2 2 1 1 2 1 3 4 1 1 2 41ps 1 1 7 1 1 1 4 4 5 1 ' +
    '3 1 1 7 2 2 7 5 2 1 1 1 1 2 2 c 2 4 7 6 1 3 1 2 6 2 1 1 2 1 5 1 1 1tqp3 9 1 3 hql 10g11 2 1 3 2 4 3 2 2 4 1 ' +
    '3l5kh 6 1wex9 3 1 3 2 1 a 6 4 1 v2cff 3ka17 alvav 1 3 281x5 1 3q3gq 2a3sqb 2 935yi 1z75p7 9 15jvr7 2 3 6jrfw ' +
    '68f54 6 1c9b2 ',
  hillTallFlat:
    'joaoe tjusp 1f0dyu byhnf 33fjwr 2x53m 13dal 16efj c9qgp bp6p0 6 1 1 4jbr as3q0 2 1 201 1 1 2 2 1 1 2 9b 1 1 3 ' +
    '2cl 2 4 1 1 1 1 1 1 1 3 3 8bh1p 1 2 2 2v9o8 f 1lk 2 2 1 2 1 mg6 3 3qe 6 lf 1 1 2 1 1 1 4 3 4 1 3jhl 1 1 2 11o 1 ' +
    '1 6 61f 4 20a 4 4 2 1 2 3 5 3 2 2 2 6 2 2 1 3 2 1 3 4 2 3 1 3 1 2 1 1 4 1 2h7 2 3 1 1 1 2 2 2 2 k 1 1 8 6 6 2 ' +
    '1ce 6 4 e 3 1 3 3 1 1 2 4 2 2 4 2 1 2 3 6 2 2 4 1f7 1 5 2 3 3 1 2 1 1 1 1 2 1 1 2 1 4 3 1 1 1 1 257 1 2 4 5 1 1 ' +
    '6 5 2 2 4 aw 4 1 593h 3nc7 7 2 2 1 2 1 1 1 2 2 2 1 3 2 2nk 2 7 f 4 2 e 7 1 6 1 b 5 5 4 1 9 3 4 2 3 8 i 7 2u8 1 1 ' +
    '2 2 1 1 1 4 2 2 1 1 2 2 1 1 c 1 1 1 1 3 1 a 2 wim0 j 4 1 fgok 1 1 2 2 1v01w 3qvrs 6 8 3 5 1 c7ci brh2 1w2q9 3xa ' +
    '1 et3 1 2rk 1 2 2 vh utzg 1df 2 33r 445vu 1 3 rm 7 1 1 my 1 2 4 1 1 25v 2dtc 3k81o 26s9g 4 1 vn 1 kq 1s9xn cposo ' +
    '2 1fbn4 3a5 1 2 1450u 1ey 3z77m 3kk95 2er 1 1 2 5 2vmx ly5 bddb 1 cr1 1 3 3 7 2 2 2 2 2 dmdes 4upzz 2z 9 dlz3m 1 ' +
    '8sb6z 1 1 1 1 1 223 2 1 14gmnq w38qy 22ho 1 4rflv 7uy13 z 2 1 faukm 1 8ru 5gc 9ezys vby4 1 qvz1e 1 wvkqs 2 3 1 1 ' +
    '1 5 9y9 2 4 v4xoe hw571 2pyhl 2 2 3 1 2 1 4 1 7wen 2 1 21qda 2 1 5 2 2 2 4 2 1 2 1 4 1 1 2 2 8 2 1 1 5 9 7 1 1 ' +
    '4fa7 n68 6 4 1 1 8ct 3 53yx 3 4 4 4 a 4 1 1 i 2 3 1 6 2 9 2 9lv 26 2 l 1 4 2 1 1 dh4g 4 2 i 6 2 e 7 9 q 7tuo 1 ' +
    'wnjp 6obo tpzl p 1mjo5 27vfp 1 1 1 1 2 2 8 mt3k a 1 1 3l5ki wqfp1 dnx2n 1 1 qjxt 2g1y4d 4 392jq6 brbhx 1 5sis7 ',
  halls:
    '13rs4 2823pe w j u77g 2hc b x hzoe7 381m v c3zwe 5 hll8e jadu 6ug1 9bxy 4i4r 8u2e 4 egcl lttah 8m88x 2c4zwo ' +
    'sqz2q pu rdh 10k 6azkl 3a3 122rq gw tt 8bn fjk6 aeiw 2oj8r 1ac 7p46d nqwk3 bmb fydne 2g4fy 7iqh qnujd 2t9b84 ' +
    '7rw5r 4dwn4x 1 1 6liy5v ',
}
// end of lists

const source = 'look of the street'
const houses = {}
// Workshops, stores and halls: 600 square metres and more on one or two floors.
// They had the front of a family house. Grey blocks or cement, rows of windows.
const plain = [0xa09486, 0xb0aaa0, 0x9b9791, 0xaca08c, 0xb4a998, 0x8f8a82]
let hall = 0
for (const step of (lanes.halls ?? '').trim().split(' ')) {
  if (!step) continue
  hall += parseInt(step, 36)
  houses[hall] = { type: 'low', design: 'hall', wall: plain[hall % 6], material: hall % 5 < 3 ? 'plaster' : 'cement_block', source }
}
for (const [name, list] of Object.entries(lanes)) {
  if (name === 'halls') continue
  const quarter = name.startsWith('old') ? 'old' : 'hill',
    floors = name.includes('Low') ? 1 : 2,
    tin = name.endsWith('Tin')
  let id = 0
  for (const step of list.trim().split(' ')) {
    if (!step) continue
    id += parseInt(step, 36)
    // The far city asks the fact for the wall, so it stands here as well.
    const design = quarterDesign(quarter, floors, id)
    houses[id] = { type: 'low', design, wall: quarterSkin(quarter, design, id).wall, source }
    if (tin) houses[id].roofColor = rust[(Math.imul(id, 0x9e3779b1) >>> 16) % rust.length]
  }
}
// The Sharambeyan museum of folk arts keeps the front with its name (squareMuseum.js).
delete houses[608714840]
// So do the shop on Rustaveli Street (rustaveliFronts.js) and the pastry shop
// in Aygestan, whose card describes its front (aygestanPlan.js).
delete houses[991108742]
delete houses[462353617]

export default {
  ...houses,
}

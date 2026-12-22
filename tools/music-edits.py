"""Edit local copies of the credited recordings. Supply the directory of original files as the only argument."""
import hashlib, json, subprocess, sys
from pathlib import Path
import re
from tempfile import TemporaryDirectory

def loudness(path):
    result = subprocess.run(['ffmpeg','-nostdin','-hide_banner','-nostats','-i',str(path),
        '-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
    stats = result.stderr.split('Summary:')[-1]
    return [float(re.search(label + r': +(-?[.0-9]+)',stats)[1]) for label in ['I','Peak']]


commons = "https://commons.wikimedia.org/wiki/File:"
sa = "CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/"
by = "CC BY 3.0 https://creativecommons.org/licenses/by/3.0/"
# Input, sha256, start, length, MP3 rate, title, performer or recordist, licence, EQ
takes = {
    'mayroke': ('Armenian_folk_dance_Mayroke_in_Motion.webm',
        '2f6a225a6bc999d44ba5b8406babebbdede87b5aca44316852ecc1dec1178c7b',
        0.35, 36.25, 80, 'Մայրոքե · Mayroke', 'Recording by T.Madoyan', sa, 'highpass=f=70,treble=g=-1.7'),
    'ververi': ('Armenian_folk_dance_at_the_Cascade.webm',
        '6ea4b87ce8807af25bcc2c17e4dbcc54755bb7373afb2218cfadd7fbd6898b34',
        0.02, 59.93, 80, 'Վերվերի · Ververi', 'Recording by T.Madoyan', sa, 'highpass=f=65,treble=g=-2.5'),
    'papuri': ('Papuri_Dance_at_Cascade.webm',
        '1153711ad1e02f4dd403012bdf0d8cb249324861e163ef9d18baa34380940e95',
        1.42, 24.47, 80, 'Փափուռի · Papuri', 'Recording by Avetisyan Ani', sa, 'highpass=f=90,treble=g=1.5'),
    'dhol': ('Performance_with_the_Armenian_dhol_01.webm',
        'a3d31db5b8844f597b2c7319ce6bb4c7edf2f3af93f08fe754d610fa8ac1e3f9',
        1.09, 29.9, 80, 'Դհոլ · Dhol', 'Mihran Badoyan / recorded by Արարատ Թրվանց', sa, 'highpass=f=47'),
    'eli-eli': ('Grigory_Esayan_-_Eli_Eli_-_Григорий_Есаян_Official_Music_Video_2016.webm',
        'c4b13727ab5968a4fb288753e05897726b0098ad17476467f4836ccc5a9e4073',
        129.05, 103.8, 96, 'Էլի Էլի · Eli Eli', 'Grigory Esayan', by, 'anull'),
    'tsiranapogh': ('Music_performed_on_the_Armenian_duduk.webm',
        '4253c1a47099a0000042f43ab0e789f7da857625e6fbf3e2272ef6f13bc31b6a',
        0, 98, 64, 'Ծիրանափող', 'Արարատ Թրվանց', sa, 'highpass=f=60'),
    'duduk': ('Sound_of_Armenian_Duduk.ogg',
        'f695419db766cc036b70804c0d9ce5ada5d972e0e632d508510f431d16483994',
        0.65, 81.66, 64, 'Դուդուկ · Duduk', 'I. Mazia', sa, 'highpass=f=60'),
    'glglalen': ('Armenian_folk_song.webm',
        '74955bdc23d8c60ff38de2c554dd55d2565ad4c7d6d0fb253c46b0e8ef7a0fb8',
        0, 106.87, 64, 'Գլգլալեն ջուրն է իջնում', 'Yan Sargsyan / recorded by Արարատ Թրվանց', sa, 'highpass=f=70'),
    'kanun': ('Kanun_music_during_the_5th_anniversary_of_Wikimedia_Armenia.webm',
        'a4f59fc3a79d129bb158f06720a5215f5bf6b715079d540d0b7ebd01ee299487',
        0, 69.53, 64, 'Քանոն · Kanun', 'Benoît Prieur', 'CC0 1.0', 'highpass=f=68'),
    'yerger': ('Kanun_music_and_singing_during_the_5th_anniversary_of_Wikimedia_Armenia.ogg',
        '594b3329813d0a69b571fd90a0528c23e8d2f8ffe105a440d85bf28a4bf5309e',
        0, 81.83, 64, 'Երգ ու քանոն', 'Benoît Prieur', 'CC0 1.0', 'highpass=f=72'),
    'alagyaz': ('Alagyaz_–_Xnki_tsar_(Armenak_Shahmuradian_sings,_Komitas_accompanies)_-_1912.ogg',
        '3185cd3dd129c9d1f5a676c55f70438e48cd7ac2bff10db7466ecd7ce657cc6d',
        0, 194.9, 64, 'Ալագյազ · Խնկի ծառ', 'Armenak Shahmuradian / Komitas', '1912 public domain recording in Armenia', 'highpass=f=110,lowpass=f=5700'),
}

def render(folder, scratch):
    out = Path(__file__).resolve().parents[1] / 'public/music'
    out.mkdir(exist_ok=True)
    rows = []
    for key, (filename, sha, start, length, rate, title, artist, terms, eq) in takes.items():
        source = folder / filename
        if hashlib.sha256(source.read_bytes()).hexdigest() != sha:
            raise ValueError('Wrong original for ' + key)
        wav, mp3 = scratch / (key+'-edit.wav'), out / (key+'.mp3')
        cmd = ['ffmpeg','-v','error','-y','-nostdin']
        fade = 3.2 if key == 'eli-eli' else 1.25
        filters = f'atrim=duration={length},{eq},afade=t=in:d=0.23,afade=t=out:st={length-fade}:d={fade}'
        subprocess.run(cmd + ['-ss',str(start),'-i',str(source),'-vn','-af',filters,'-ac','1' if rate == 64 else '2','-ar','44100','-c:a','pcm_f32le',str(wav)],check=True)
        lu, peak = loudness(wav)
        gain = min(-16-lu,-2-peak)
        tags = dict(title=title, artist=artist, album='Barev, Yerevan! · Yerevan FM', copyright=terms,
            source=commons+filename, comment='Excerpt, levels, EQ and fades by Yerevan FM. '+(
            'Words and music by Grigor Kyokchyan. Original https://www.youtube.com/watch?v=96s_QR60ehQ' if key=='eli-eli' else ''))
        args = [v for k,x in tags.items() for v in ('-metadata',k+'='+x)]
        subprocess.run(cmd+['-i',str(wav),'-af',f'volume={gain:.2f}dB' if gain >= -1 and lu+gain >= -19 else 'loudnorm=I=-16.4:TP=-2.3:LRA=10','-ar','44100','-map_metadata','-1','-c:a','libmp3lame','-b:a',str(rate)+'k',
                            '-id3v2_version','4']+args+[str(mp3)],check=True)
        wav.unlink()
        lu, peak = loudness(mp3)
        data = mp3.read_bytes()
        row = dict(id=key,seconds=length,LUFS=lu,peak_dBTP=peak,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
        print(row,flush=True)
        rows.append(row)
    Path(__file__).with_name('recordings.json').write_text(json.dumps(rows,indent=2)+'\n')

if __name__ == '__main__':
    with TemporaryDirectory() as temp:
        render(Path(sys.argv[1]), Path(temp))

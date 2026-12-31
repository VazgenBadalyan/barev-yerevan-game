import { plain, startOf } from '../src/bigScreenWishes.js'

// First names that go up on the big screen at once. Every other word waits for a yes, so
// nobody can put an insult on the square. A name that is missing here is no problem: it
// only takes a little longer. Kept in small letters. Names that people use to provoke
// others, like those of politicians, are left out on purpose.
const names = `
անահիտ անի աննա արամ արմեն արթուր արտակ արտյոմ արտաշես արման արմինե արփի արփինե արուսյակ արուս արեն արեգ արսեն արտավազդ աշոտ աստղիկ աստղ ալեքսանդր ալիսա ալինա ալվարդ ամալյա անուշ անուշիկ անդրանիկ անժելա անգելինա ադրինե ազատ աիդա ալեն ավետիս ավետիք աղասի այվազ
բագրատ բաբկեն բելլա բենիամին գագիկ գայանե գարիկ գևորգ գոհար գոռ գրիգոր գուրգեն գեղամ դավիթ դիանա դանիել դավո ելենա եվա եվգինե երվանդ եղիշե եղիսաբեթ զավեն զառա զարուհի զարինե զոյա էդգար էդվարդ էլեն էլենա էլյա էլինա էլմիրա էմիլ էմիլի էմմա էրիկ էրիկա էռնեստ
թամարա թաթուլ թագուհի թերեզա թորգոմ ժաննա ժորա իգոր իննա իրինա իսկուհի լեո լեւոն լևոն լիա լիանա լիլիթ լիլիա լուսինե լուիզա լուսիկ լուիզ լիզա լենա լաուրա լալա խաչիկ խաչատուր խորեն կարեն կարինե կարապետ կարլեն կամո կիմա կորյուն կարո կրիստինե
հայկ հասմիկ հակոբ համլետ համբարձում հարություն հեղինե հենրիկ հերմինե հովհաննես հովիկ հովսեփ հրաչ հրաչյա հրանտ հրայր հռիփսիմե հայարփի հայկուհի հովնան ղազար ղևոնդ մանե մարի մարիա մարիամ մարինե մարիաննա մարգարիտա մարատ մարտին մարկ մաքս մելինե մելանյա մելիք մերի միլենա միքայել միշա միհրան միլա մհեր մնացական մովսես մուշեղ մկրտիչ մանուկ մանուշակ մայա
նազելի նազիկ նաիրա նաիրի նանե նարա նարե նարեկ նարինե նատալի նելլի ներսես նինա նիկա նոնա նունե նոյ նորայր նվեր շահեն շուշան շուշանիկ շողիկ շողեր շավարշ ոսկան ովսաննա պարույր պետրոս պավել պողոս ջուլիետա ջեմմա ջիվան ռաֆայել ռազմիկ ռոբերտ ռոման ռուբեն ռուբինա ռուզան ռուզաննա ռիտա ռայա ռաֆիկ ռաֆֆի ռոզա ռուդիկ
սամվել սամսոն սաթենիկ սաթիկ սահակ սարգիս սարո սաշա սեդա սերգեյ սերոբ սևակ սեւակ սիրանուշ սիրուն սիլվա սիմոն սոնա սոֆի սոֆյա սոս սոսե սոֆիա սուսաննա սուրեն սպարտակ ստեփան ստելլա սյուզի սյուզաննա սեյրան սվետլանա վազգեն վալերի վահագն վահան վահե վահրամ վանիկ վանուհի վանո վարազդատ վարդան վարդուհի վարդիթեր վարսենիկ վարուժան վաչե վաչագան վիգեն վիկտորյա վիլեն վոլոդյա վրեժ վրույր
տաթև տաթեւ տատյանա տիգրան տիգրանուհի տիրան տարոն րաֆֆի ցողիկ ցովինար փառանձեմ փայլակ քրիստինե քնարիկ քնար քաջիկ օլգա օլյա օֆելյա օհան օվսաննա ֆելիքս ֆրիդա յանա յուրա յուրի յուլիա
анаит ани анна анюта аня арам армен артур артак артём артем арман армине арпи арпине арсен арен арег ашот астхик алекс александр александра алексей алёна алена алина алиса алла анастасия настя анатолий ангелина анжела андрей антон арина аида ася амалия ануш андраник ваган ваге вагаршак ваграм вадим вазген валентин валентина валерий валерия ваня вардан вардуи варя варвара василий вася вера вероника виген вика виктор виктория виолетта виталий владислав влада владимир вова волода володя вячеслав
гагик гаяне гарик галина галя геворг геннадий гена георгий глеб гоар гор григор григорий гриша гурген давид дана даниил данила даниэль дарина дарья даша денис диана дима дмитрий ева евгений евгения екатерина катя елена елизавета жанна женя жора завен зара заруи зина зоя иван игорь илона илья инга инна ира ирина карен карина карине карапет кира кирилл константин костя кристина ксения ксюша
лали лара лариса лаура лена леон леонид лёня лёва лева левон лёша леша лиана лида лидия лиза лиля лилия лилит лия луиза лусине люба любовь людмила люда люся маша мария мари мариам марианна марина марине марк марта мартин марат маргарита рита макс максим мане матвей мгер мелине мери микаел милана милена мила михаил миша наира надежда надя назели нана нане наре нарек нарине наталья наталия наташа нелли никита николай нина ника ноэль нона нуне оганес ованнес оксана олег олеся ольга оля павел паша петя пётр петр полина
христина християн раиса рая рафаэль рафик регина ренат роберт родион роза роман рома ростислав рубен рузанна руслан руслана саак саша самвел сарик саркис сатеник света светлана сева седа семён семен сергей серёжа сережа серж слава снежана соня софия софья софи станислав стас степан стёпа стелла сурен сусанна таисия тамара таня татьяна татев тигран тимофей тимур тоня ульяна фёдор федор феликс шаген шушан шушаник эдгар эдуард эдик элен элина элла эмиль эмма эрик эрика эля юлия юля юра юрий юлиана яна ярослав ярослава яша
anahit ani anna aram armen artur arthur artak artyom artem arman armine arpi arpine arsen aren areg ashot astghik astrid alex alexa alexander alexandra alexis alice alicia alina alisa allen allison amalia amanda amber amelia amy ana anais andranik andrea andrew angela angelina anita ann anne annie anthony antonio anush aida adam adele adrian adrienne agnes aiden alan albert alec alfred ali alba audrey ava aurora austin avery avet
barbara bella ben benjamin beth bianca bill bob bobby brandon brian bruno camila carl carla carlos carmen carol caroline catherine cathy charles charlie charlotte chloe chris christian christina christine christopher claire clara claudia cristina daisy dan dana daniel daniela danny daria david davit dean debbie deborah denis dennis derek diana diane diego dina dominic donna dylan
eddie edgar edith eduard edward elen elena eli eliana elias elijah elina elisa elise eliza elizabeth ella ellen ellie elsa emil emilia emily emma emmanuel eric erica erik erika ethan eugene eva evan eve evelina evelyn fabian felix fiona frances frank fred gabriel gabriela gabriella gagik gary gayane garik garo george georgia gevorg gina gloria goar gohar gor grace greg gregory greta grigor gurgen hagop harry harut harutyun hasmik hayk hayley heather helen helena henrik henry hovhannes hovik hovsep hrach hrant hripsime hugo
ian igor ina inga irene irina iris isaac isabel isabella ivan ivy jack jacob jake james jamie jan jana jane janet jasmine jason jean jeff jeffrey jennifer jenny jeremy jerry jessica jessie jill jim jimmy joan joanna joe joel john johnny jonathan jordan jose joseph josh joshua juan judith judy julia julian juliana julie juliet justin kara karen karine karina karl karo kate katherine kathleen kathryn katie katya kelly ken kenneth kevin khachik kim kira kristina kristine kyle
lala lana lara larisa laura lauren lea leah lena leo leon leonard levon lia liam liana lika lili lilia lilit lilith lily linda lisa liza logan lola lora lori louis louise luca lucas lucia lucy luis luiza luke luna lusine lydia madison maggie mane marat marc marco maria mariam marianna marie marina marine mario mark marta martha martin mary mason mateo matt matthew max maya megan mel melanie meline melissa meri mher mia michael michelle miguel mihran mike mikael mila milena miriam misha monica monika muriel
nadia naira nairi nancy nane nara nare narek narine natalia natalie natasha nathan nazeli nazik nelly nerses nicholas nick nicole nicolas nika nina noah noel nona nora norayr nune oleg olga oliver olivia oscar oskar pablo pamela patricia patrick paul paula pavel peter petros philip phillip rachel rafael raffi rafi ralph ray raya raymond rebecca regina renata richard rima rita robert roberto robin roman ron ronald rosa rose roza ruben ruby ruslan russell ruth ruzanna ryan
sahak sam samantha samuel samvel sandra sara sarah sargis sarkis saro sasha satenik scott sean sebastian seda serena sergey sergei serj seta sevak sevan shahen sharon shant shushan silva simon sirun siranush sofia sofi sofya sona sonia sophia sophie sose stacy stella stepan stephanie stephen steve steven sue suren susan susanna susie suzy sveta svetlana sydney sylvia talin taline tamar tamara tania tanya tara taron tate tatev tatevik tatiana taylor ted teresa thomas tigran tim timothy tina toby tom tommy tony tracy valentina valeria vanessa vahag vahagn vahan vahe vahram vardan varduhi vartan vazgen vera veronica victor victoria viken vigen vika viktor viktoria vincent violet virginia vlad wendy william yana yelena yeva yulia yuri zara zaven zoe zoya
`
// Everybody else somebody writes to. These stand alone, or beside a name only with a comma
// or an "and" between them, because "Aram sister" is no greeting any more.
const others = `
մամա պապա մայրիկ հայրիկ տատիկ պապիկ տատ պապ տատի պապի քույրիկ ախպերս ախպեր քույրիկս մամաս պապաս տատիկս պապիկս մայրիկս հայրիկս սիրելիս ջանս կյանքս հոգիս երևան հայաստան բոլորը ընկերս ընկերներս
мама папа бабушка дедушка бабуля дедуля мамочка папочка татик папик любимая любимый сестра сестрёнка брат братик доченька сынок дочка сын друзья ереван армения дядя тётя родная родной солнышко
mom mum mommy mama dad daddy papa grandma grandpa granny tatik papik mayrik hayrik babushka dedushka sister brother honey darling sweetheart everyone friends yerevan armenia glendale
`
// Upper and lower case, е and ё, եվ and և are the same, see plain.
const set = (words) => new Set(plain(words).split(/\s+/).filter(Boolean))
export const firstNames = set(names)
const people = set(others)
const dear = set('ջան джан jan')
const between = /\s*,\s*|\s+(?:and|և|ու|и|&)\s+/u
// What people put after a name when they are glad.
const cheer = /[\s!?.…❤♥💛🧡💙💜💚🤍😘😍🥰🎄🎉✨🥳🎆🎇⭐🌟🥂\ufe0f]+$/u
// Ani · Anna-Maria · Mary Ann · Ani jan · mama, Aram and Nare
export const known = (text) =>
  plain(text.replace(cheer, ''))
    .split(between)
    .every((one) => {
      const words = one.split(/[\s-]+/)
      if (words.length > 1 && dear.has(words.at(-1))) words.pop()
      return (words.length < 3 && words.every((q) => firstNames.has(q))) || (words.length === 1 && people.has(words[0]))
    })
// One of the ten ready lines alone, a known name alone, or the one after the other, with a
// comma or without. All other words are somebody's own and wait for a yes.
export function atOnce(text) {
  const q = startOf(text, true)
  return q && !q.rest ? true : known(q ? q.rest : text)
}
// "narine" and "NARINE" both go up as Narine.
export function named(text) {
  const q = startOf(text, true),
    rest = q ? q.rest : text
  if (!known(rest)) return text
  const name = rest.toLowerCase().replace(/(^|[\s,-])(\p{Ll}[\p{L}\p{M}]*)/gu, (all, gap, word) => (/^(and|և|եւ|ու|и|ջան|джан|jan)$/.test(word) ? all : gap + word[0].toUpperCase() + word.slice(1)))
  return text.slice(0, text.length - rest.length) + name
}

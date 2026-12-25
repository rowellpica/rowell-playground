import type { CharId } from '../../types'
import type { Day } from '../case'
import { parseScene, type Scene } from '../../engine'

export const SCENES: Record<string, Scene> = {}
const S = (id: string, who: CharId, src: string) => { SCENES[id] = parseScene(id, who, src) }

export const DAYS: Day[] = [
  { name: 'Linggo || Sunday', title: 'Ang Lata || The Tin', weather: 'araw', queue: ['d1_lola', 'd1_bebang', 'x', 'd1_buknoy', 'd1_sir', 'x', 'd1_kap'], night: 'n1' },
  { name: 'Lunes || Monday', title: 'Malulutong na Pera || Crisp New Bills', weather: 'araw', queue: ['x', 'd2_tonyo', 'd2_marivic', 'x', 'd2_lovely', 'x', 'd2_bebang'], night: 'n2' },
  { name: 'Martes || Tuesday', title: 'Balitang Kanto', weather: 'araw', queue: ['d3_jepoy', 'x', 'x', 'd3_kap', 'd3_buknoy', 'x', 'd3_sir'], night: 'n3' },
  { name: 'Miyerkules || Wednesday', title: 'Limang Bituin || Five Stars', weather: 'ulan', queue: ['x', 'd4_bebang', 'd4_marivic', 'x', 'd4_lovely', 'x', 'd4_tonyo'], night: 'n4' },
  { name: 'Huwebes || Thursday', title: 'Pulang Tinta || Red Ink', weather: 'brownout', queue: ['d5_marivic', 'x', 'd5_jepoy', 'x', 'd5_tonyo', 'd5_sir'], night: 'n5' },
  { name: 'Biyernes || Friday', title: 'Sino ang Nakakita? || Who Saw It?', weather: 'araw', queue: ['x', 'd6_buknoy', 'd6_bebang', 'x', 'd6_kap', 'd6_jepoy', 'd6_sir'], night: 'visit' },
  { name: 'Sabado || Saturday', title: 'Bisperas || Fiesta Eve', weather: 'araw', queue: ['d7_buknoy', 'x', 'd7_marivic'], night: '' },
]

// ================= LINGGO =================
S('d1_lola', 'lola', `
+fx ring
lola/worried: Hello? Apo? Gising ka na ba? || Hello? Apo? Are you up yet?
me: Opo, La. Kumusta po kayo riyan sa ospital? || Yes, Lola. How are you doing there in the hospital?
lola: Mabuti na. Isang linggong pahinga raw, sabi ng doktor. High blood lang naman. || Better. The doctor wants me to rest for a week. It's only high blood pressure.
lola/happy: Ikaw muna ang bantay sa tindahan, ha? Madali lang 'yan. || You'll mind the store for me, won't you? It's easy.
lola: Ibigay ang hinihingi. Suklian nang tama. At makinig ka. Doon mo makikilala ang mga tao. || Give them what they ask for. Count the change right. And listen. That's how you get to know people.
lola/worried: Saka, {me}… kung may marinig ka tungkol sa akin… || And, {me}… if you hear anything about me…
me: Ano po 'yon, La? || Hear what, Lola?
lola/sad: Wala. Magbukas ka na. May tao na yata. || Nothing. Go and open up. I think someone's there.
`)

S('d1_bebang', 'bebang', `
bebang/shock: Ay! Bukas na! Akala ko isinara na 'to ng barangay! || Oh! It's open! I thought the barangay had shut this place down!
bebang: Ikaw ba 'yong apo? {me}, 'di ba? Ako si Aling Bebang. Kilala ako rito. || You're the grandchild, aren't you? {me}, right? I'm Aling Bebang. Everyone here knows me.
order kape:1 pay 20 | Isang kape nga, 'nak. 'Yong kaya akong gisingin. || One coffee, dear. The kind that can wake even me.
bebang/happy: Uy, tama ang sukli. Mana sa Lola mo. Kaya nga nagulat ako, e. || Ooh, correct change. Just like your Lola. That's why I was so shocked.
me: Nagulat po saan? || Shocked about what?
bebang/sly: Naku. Hindi mo pa alam? || Oh dear. You haven't heard?
bebang: 'Yong pondo ng pista. Apatnapu't walong libo. Kay Caring ipinatago, sa lata ng biskwit. || The fiesta fund. Forty-eight thousand pesos. They gave it to Caring to keep, in a biscuit tin.
bebang/shock: Kahapon, binuksan sa barangay. Alam mo'ng laman? Karayom! Sinulid! Butones! || They opened it at the barangay hall yesterday. Know what was inside? Needles! Thread! Buttons!
-- Lata ng biskwit na may gamit-panahi. Sa ibang pagkakataon, nakakatawa sana. || A biscuit tin full of sewing things. Any other week, that would be funny.
ask 2 -> bye
* Kailan po nawala ang pera? || When did the money go missing? -> kailan
*! Sino raw po ang kumuha? || Who do they say took it? -> sino
* Ano po'ng nangyari kay Lola? || What happened to Lola? -> lola
:kailan
bebang: E 'di noong Biyernes! Nag-brownout, alas-otso diyes hanggang alas-nuwebe. || Friday, of course! The brownout, from ten past eight until nine o'clock.
bebang/shock: Pitch black! Diyan bumagsak ang Lola mo. Ang daming pumasok sa tindahan para tumulong. || Pitch black! That's when your Lola collapsed. So many people ran into the store to help.
bebang/sly: Kahit sino, puwedeng dumampot. || Anyone could have grabbed it.
+clue brownout
back
:sino
bebang/sly: Huwag mong sasabihing sa akin galing, ha. Pero sabi nila… si Lola mo raw. || Now, you didn't hear this from me. But they say… it was your Lola.
choice
*! Sino po'ng nakakita? || Who saw it? -> nakita
* Hindi magagawa ni Lola 'yon! || Lola would never do that! -> galit
:nakita
bebang/worried: Ha? E… wala. Sabi lang. || Huh? Well… nobody. It's just what they say.
me: Sabi po nino? || What who says?
bebang/worried: Sabi… ko yata? || What… I say, I think?
-- May tao palang puwedeng magulat sa sarili niyang tsismis. || So a person can be surprised by her own gossip.
+clue lola
+heart bebang 1
back
:galit
bebang/worried: Ay, hindi ko naman sinasabing totoo! Sinasabi ko lang na sinasabi! || Now, now, I'm not saying it's true! I'm only saying that it's being said!
+clue lola
back
:lola
bebang/sad: Bumagsak siya sa may counter habang brownout. Ako ang unang sumigaw. || She collapsed by the counter during the brownout. I was the first to scream.
bebang: Si Tonyo ang bumuhat, sinakay sa tricycle. Kung wala 'yon, naku. || Tonyo carried her out and drove her off in his tricycle. Without him, oh, I don't want to think.
+heart bebang 1
back
:bye
if clue:brownout -> tapos
bebang: Basta noong brownout 'yon nangyari. Biyernes, alas-otso diyes hanggang alas-nuwebe. Itaga mo. || Anyway, it happened in the brownout. Friday, ten past eight until nine. Mark my words.
+clue brownout
:tapos
bebang/happy: O siya. Babalik ako bukas. Araw-araw akong bumabalik. || Well then. I'll be back tomorrow. I'm back every day.
end
`)

S('d1_buknoy', 'buknoy', `
buknoy/normal: Pabili po ng kendi! || Candy, please!
order kendi:3 pay 5 | Tatlo po. Tatlong kendi. || Three, please. Three candies.
buknoy/normal: Ikaw po ba 'yong magnanakaw? || Are you the thief?
me: Ha? Hindi, a. || What? No.
buknoy/happy: Okay po. || Okay.
-- Naniwala siya agad. Sana ganoon din ang iba. || He believed it right away. If only everyone were like that.
buknoy/worried: Kulang po ng piso 'yong pambili ko ng isa pa. Para po kay Muning. || I'm one peso short for one more. It's for Muning. The cat.
choice
* Sige, libre na. Para kay Muning. || Go on, it's free. For Muning. -> libre
* Hindi kumakain ng kendi ang pusa. || Cats don't eat candy. -> hindi
:libre
+heart buknoy 1
+money -1
buknoy/happy: Salamat po! Hindi ka nga magnanakaw! || Thank you! You're really not a thief!
end
:hindi
buknoy/sad: …Alam ko po. || …I know.
end
`)

S('d1_sir', 'sir', `
sir: Magandang umaga. Ikaw si {me}. Tinuruan ko ang nanay mo. || Good morning. You must be {me}. I taught your mother.
order pandesal:5 kape:1 pay 50 | Limang pandesal at isang kape, kung maaari. || Five pandesal and one coffee, if I may.
sir/happy: Eksakto. Mahusay ka sa sipnayan. || Exact. You are good at arithmetic.
sir: Huwag mo sanang masamain. 'Yong karatula ninyo… || Please don't take this badly. But your sign…
-- BAWAL UMUTANG NG WALANG PAALAM. Sulat-kamay ni Lola. || BAWAL UMUTANG NG WALANG PAALAM. “No credit without asking.” Lola wrote it by hand.
sir: “Nang walang paalam.” N-A-N-G. Paraan ang tinutukoy. || It should be “nang,” not “ng.” N-A-N-G. We use it to say how a thing is done.
-- Naglabas siya ng pulang bolpen at itinuwid ito. Mukhang matagal na niyang gustong gawin. || He took out a red pen and fixed it. He seems to have wanted to for a long time.
ask 2 -> bye
* Kayo po ang ingat-yaman ng pista? || You're the fiesta treasurer? -> yaman
*! Naniniwala po ba kayong si Lola ang kumuha? || Do you believe Lola took it? -> lola
* Kumusta po kayo, Sir? || How have you been, Sir? -> kumusta
:yaman
sir: Oo. ₱48,500. Binilang ko nang dalawang beses. Ako ang nag-tape at pumirma. || Yes. ₱48,500. I counted it twice. I taped the tin shut and signed the tape myself.
sir/normal: Dinala ko rito noong Huwebes ng hapon. Kay Caring lang ako may tiwala. || I brought it here on Thursday afternoon. Caring is the only one I trust.
+clue count
back
:lola
sir/sad: Hindi. || No.
-- Siya pa lang ang nagtanggol kay Lola nang ganoon kabilis. || Nobody else has defended Lola that quickly.
sir: Kahit ano'ng sabihin nila, hindi si Caring. || Whatever they say, it was not Caring.
+heart sir 1
back
:kumusta
sir/normal: Mabuti naman. Tahimik ang bahay. Walong buwan na. || Well enough. The house is quiet. It has been eight months.
me: Condolence po ulit, Sir. Kay Ma'am Cora. || I'm so sorry, Sir. About Ma'am Cora.
sir/sad: Salamat. Kakaunti na ang bumabanggit ng pangalan niya. || Thank you. Not many people say her name anymore.
+heart sir 1
back
:bye
if clue:count -> tapos
sir: Ako ang nagtago ng pera sa lata. ₱48,500. Binilang ko nang dalawang beses, saka ko nilagyan ng tape at pirma. || I put the money in the tin. ₱48,500. I counted it twice, then taped it shut and signed it.
+clue count
:tapos
sir: Kung kailangan mo ng tulong, naroon lang ako sa dulo ng kalye. || If you need help, I am just at the end of the street.
end
`)

S('d1_kap', 'kap', `
+fx tarp
kap/happy: Good afternoon! Kapitan Boyet. Serbisyong may ngiti! || Good afternoon! Kapitan Boyet. Your barangay captain. Service with a smile!
order softdrink:2 chichirya:1 pay 100 | Dalawang softdrink, isang Tsismaks. 'Yong malamig, ha. || Two sodas, one Tsismaks. Cold ones, okay?
kap: So. Ikaw pala ang apo. Prangkahan tayo. || So. You're the grandchild. Let me be frank.
kap/angry: Forty-eight five. Pera ng tao. Nawala sa bahay ng Lola mo. || Forty-eight five. The people's money. Lost in your Lola's house.
me: Wala pa pong patunay na si Lola. || There's no proof it was Lola.
kap: Kaya nga binibigyan ko kayo ng panahon. Until Saturday. Bisperas. || That's why I'm giving you time. Until Saturday. Fiesta eve.
kap/worried: Kapag walang lumabas na pera o pangalan, mapipilitan akong magpa-blotter. Kay Aling Caring. || If no money and no name turns up by then, I'll have to file a report. Against Aling Caring.
choice
* Bigyan n'yo po ako ng isang linggo. Hahanapin ko. || Give me one week. I'll find it. -> kaya
* Nakita n'yo po bang may pera sa lata? || Did you see any money in the tin yourself? -> nakita
:kaya
kap/happy: Fighting spirit! Gusto ko 'yan. Iboboto ka ng mga tao balang araw. || Fighting spirit! I like that. People will vote for you someday.
goto dulo
:nakita
kap/worried: Ako? Hindi. Pagbukas ko, puro sinulid na. Bakit mo natanong? || Me? No. When I opened it, it was all thread. Why do you ask?
-- Hindi ko rin alam kung bakit. Pero parang mahalaga. || I don't know why either. But it feels important.
+heart kap 1
:dulo
kap: O, sa inyo muna 'to. Ebidensya. Nakakahiya sa hall, ginagawang lagayan ng ballpen. || Here, you keep this. Evidence. It's embarrassing. The hall was using it for ballpens.
-- Iniabot niya ang isang asul na lata ng biskwit. || He handed over a blue biscuit tin.
+clue tin
end
`)

S('n1', 'lola', `
-- 9:40 ng gabi. Sarado na ang tindahan. Nasa mesa ang lata. || 9:40 PM. The store is closed. The tin is on the table.
+fx tin
-- Sinulid. Puti, itim, isang gintong rolyo. Mga butones na iba-iba ang laki. Walang pares. || Thread. White, black, one gold spool. Buttons in every size. No two alike.
-- Sa pinakailalim, may didal. Bakal. Luma. May nakaukit. || At the very bottom, a thimble. Steel. Old. Something is engraved on it.
-- Isang maliit na bulaklak. At isang letra. || A tiny flower. And one letter.
+clue didal
-- C. || C.
-- …Caridad. Lola Caring. || …Caridad. Lola Caring.
me: Hindi. Hindi puwede. || No. It can't be.
end
`)

// ================= LUNES =================
S('d2_tonyo', 'tonyo', `
tonyo: Pabili. || One order.
order pancit:1 pay 20 | Pancit. Isa. Wala nang itlog. || Noodles. One. No egg today.
tonyo: Magkano utang ko. || How much do I owe.
-- Nasa listahan ni Lola: ANTONIO VILLAMOR (TONYO), ₱640. Tatlong buwan na. || It's in Lola's list: ANTONIO VILLAMOR (TONYO), ₱640. Three months old.
me: Six hundred forty po. Pero hindi naman po kailangan ngayon… || Six hundred forty. But you really don't have to pay it now…
+fx cash
-- Inilapag niya ang pera. Malulutong. Walang tupi. || He put the money down. Crisp bills. Not one fold.
+money 640
tonyo: Bayad na. || Paid.
+clue bayad
ask 2 -> bye
* Salamat po sa pagbuhat kay Lola. || Thank you for carrying Lola out. -> salamat
*! Kayo po ang huling lumabas dito noong Biyernes? || Were you the last one to leave here on Friday? -> huli
* Ang dami n'yo pong pera ngayon, a. || You have a lot of money today. -> pera
:salamat
tonyo/sad: Magaan siya. Hindi dapat ganoon kagaan ang Lola mo. || She's light. Your Lola shouldn't be that light.
tonyo: Pakainin mo nang maayos pag-uwi. || Feed her well when she comes home.
+heart tonyo 1
back
:huli
tonyo/normal: Oo. || Yes.
tonyo: Bumalik ako. Bukas ang tindahan, madilim. Isinara ko. Limang minuto. || I came back. Store was open, dark. I closed it. Five minutes.
me: May nakita po kayong kakaiba? || Did you see anything strange?
tonyo/worried: Pusa. || A cat.
+clue huli
back
:pera
tonyo/angry: Pinaghirapan ko 'yan. || I worked for that.
-- Hindi ko pa siya nakitang ganoon kabilis tumalikod. || I've never seen him turn away so fast.
+heart tonyo -1
back
:bye
tonyo/normal: Sige. || Right.
if clue:huli -> tapos
tonyo: Ako nga pala ang nagsara nito noong Biyernes. Palitan mo'ng kandado. Mahina. || I'm the one who locked up here on Friday, by the way. Change the padlock. It's weak.
+clue huli
:tapos
end
`)

S('d2_marivic', 'marivic', `
marivic: Magandang tanghali, anak. Kumusta ang Lola mo? || Good afternoon, dear. How is your Lola?
order kape:1 kandila:2 pay 50 | Kape, saka dalawang kandila. Baka mag-brownout na naman, may tinatapos akong gown. || Coffee, and two candles. There may be another brownout, and I have a gown to finish.
marivic/worried: Alam ko ang iniisip ng mga tao. Lata ng panahi, e 'di ang mananahi. || I know what people are thinking. A sewing tin, so it must be the seamstress.
ask 2 -> bye
*! Sa inyo po ba 'yong lata? || Is the tin yours? -> lata
* Puwede n'yo po bang tingnan 'yong laman? || Could you take a look at what's inside? -> tingin
* Para po kanino ang gown? || Who is the gown for? -> gown
:lata
marivic/normal: Hindi. Heto ang akin, kasama ko palagi. Kumpleto. || No. Here's mine, I always carry it. Nothing is missing.
-- Inilabas niya ang sarili niyang lata. Mas luma pa. Kabisado niya ang bawat karayom. || She took out her own tin. It's even older. She knows every needle in it.
+clue marivic
back
:tingin
marivic: Hmm. Maayos ang pagkakarolyo. Hindi ito basura. May nagmahal dito. || Hmm. Neatly wound. This isn't junk. Somebody loved these things.
marivic/sad: 'Yong gintong sinulid… pang-okasyon 'yan. Kasal. O burol. || This gold thread… you save it for occasions. A wedding. Or a wake.
me: May didal po, may letrang C. || There's a thimble with a letter C.
marivic/worried: C… Parang nakita ko na 'yan. Hindi ko maalala kung saan. || C… I think I've seen that before. I can't remember where.
+heart marivic 1
+set nakita_didal
back
:gown
marivic/happy: Sa Reyna ng Pista. Tatlong linggo ko nang tinatahi. Huwag mong sasabihin ang kulay. || For the Fiesta Queen. I've been sewing it for three weeks. Don't tell anyone the color.
marivic: Kung wala na ang pondo, hindi na rin ako mababayaran. Pero tatapusin ko pa rin. || If the fund is gone, I won't be paid either. But I'm going to finish it.
+heart marivic 1
back
:bye
if clue:marivic -> tapos
marivic: Bago mo itanong: hindi akin ang latang 'yan. Heto ang akin, o. Kasama ko palagi. || Before you ask: that tin isn't mine. See, here's mine. It's always with me.
+clue marivic
:tapos
marivic: Mag-iingat ka sa mga sabi-sabi, anak. Mas mahirap tastasin 'yan kaysa tahi. || Be careful with hearsay, dear. It's harder to unpick than any stitch.
end
`)

S('d2_lovely', 'lovely', `
lovely/happy: Hiii mga mii! Ay, sorry. Sanay na ako. Hi, {me}! || Hiii besties! Oh, sorry. Force of habit. Hi, {me}!
order shampoo:4 softdrink:1 pay 100 | Four shampoo sachets, one softdrink. Para fresh tayo sa live mamaya! || Four shampoo sachets, one soda. Gotta look fresh for my live later!
ask 2 -> bye
* Ang dami n'yo pong bagong paninda online. || You have so many new items online. -> stocks
*! Nasaan po kayo noong brownout? || Where were you during the brownout? -> nasaan
* May narinig po ba kayo tungkol sa pondo? || Have you heard anything about the fund? -> pondo
:nasaan
lovely/shock: Ako? Biyernes? Naka-live ako no'n! Eight-thirty! Ang daming nag-mine! || Me? Friday? I was live! Eight-thirty! So many people typed “mine!”
lovely/sly: Hindi ako lumabas ng bahay. Promise. Cross my heart, free shipping. || I never left the house. Promise. Cross my heart, free shipping.
+clue live
back
:stocks
lovely/happy: 'Di ba? New drop! Pang-pista! May sequins! || Right? New drop! Fiesta collection! With sequins!
me: Saan po galing ang puhunan? || Where did you get the money to buy them?
lovely/worried: Sa… sipag? Grabe ka naman magtanong, para kang BIR. || From… hard work? Wow, you ask questions like the tax office.
back
:pondo
lovely/sly: Mii, ang sabi ni Aling Bebang, 'yong driver daw ang huling lumabas dito. || Bestie, Aling Bebang says the driver was the last one to leave this place.
me: Nakita po ba niya? || Did she see him?
lovely/normal: E 'di sinabi lang din sa kaniya. Ganyan talaga 'pag nagva-viral. || No, somebody told her too. That's just how things go viral.
+heart lovely 1
back
:bye
if clue:live -> tapos
lovely/sly: Saka kung tatanungin mo ako: naka-live ako noong Biyernes. Eight-thirty. Hindi ako lumabas. Okay? Okay. || And if you're going to ask: I was live on Friday. Eight-thirty. Never went out. Okay? Okay.
+clue live
:tapos
lovely/happy: Bye mii! Follow for more! || Bye bestie! Follow for more!
end
`)

S('d2_bebang', 'bebang', `
bebang/happy: Kape ulit! Saka balita. Ikaw muna'ng mauna. || Coffee again! And news. You go first.
order kape:1 chichirya:1 pay 50 | Isang kape, isang Tsismaks. Mahaba 'tong usapang 'to. || One coffee, one Tsismaks. This is going to be a long talk.
bebang/sly: O? Ano na? Sino-sino ang bumili? Ano'ng sinabi? || So? What's new? Who came by? What did they say?
choice
*$ Ikuwento: Nagbayad si Mang Tonyo, ₱640, malulutong. || Tell her: Mang Tonyo paid his ₱640, in crisp new bills. -> tsismis
* Bumili lang po sila, Aling Bebang. || They only bought things, Aling Bebang. -> wala
*! Kayo po ang mauna. Ano'ng NAKITA n'yo, hindi narinig? || You first. What did you SEE, not hear? -> nakita
:tsismis
bebang/shock: SIX FORTY?! Si TONYO?! Na umutang ng itlog noong isang linggo?! || SIX FORTY?! TONYO?! The man who bought an egg on credit last week?!
bebang/sly: Naku. Naku naku naku. Hindi ko ito ikukuwento kahit kanino. || Oh my. Oh my, oh my, oh my. I won't tell a soul.
-- Tumayo siya agad. Hindi pa ubos ang kape. || She was on her feet at once. She hadn't even finished her coffee.
+rumor tonyo
+heart bebang 1
+heart tonyo -1
goto dulo
:wala
bebang/sad: Ay. Ang damot. Mana ka nga sa Lola mo, hindi rin 'yon nagkukuwento. || Aw. So stingy. Just like your Lola. She never tells me anything either.
-- Sinabi niya iyon na parang reklamo. Pero parang papuri ang dating. || She said it like a complaint. It sounded more like praise.
+heart tonyo 1
goto dulo
:nakita
bebang/worried: Nakita? 'Yong… sarili kong mata? || See? With… my own eyes?
bebang: Ang totoo? Madilim. Flashlight lang. Nakita ko si Tonyo, si Jepoy, saka may babaeng dumaan. Mabilis. Kumikinang ang damit. || Honestly? It was dark. Just flashlights. I saw Tonyo, Jepoy, and some woman going by. Fast. Her clothes sparkled.
-- Kumikinang. Sequins. || Sparkled. Sequins.
+set babae
+heart bebang 1
:dulo
bebang/normal: Hoy, may bago palang post ang Balitang Kanto. 'Yong page na walang pangalan. Tingnan mo mamaya. || Hey, there's a new post on Balitang Kanto. The street news page nobody signs. Have a look later.
end
`)

S('n2', 'jepoy', `
-- 10:15 ng gabi. Umilaw ang cellphone mo. || 10:15 PM. Your phone lights up.
+fx ping
-- BALITANG KANTO: “HULING PUMASOK NG BROWNOUT. KAYO NA HUMUSGA.” 214 reactions. 63 comments. || BALITANG KANTO, the street news page: “LAST ONE IN DURING THE BROWNOUT. YOU BE THE JUDGE.” 214 reactions. 63 comments.
-- May litrato. Itong tindahan. Madilim. May tao sa loob, malabo, may hawak na flashlight. || There's a photo. This store. Dark. A blurry person inside, holding a flashlight.
+clue post
-- Kuha ito mula sa itaas. Sa tapat. || It was taken from above. From across the street.
-- Tumingala ka sa bintana. Sa kabilang kalye, may kurtinang biglang nagsara. || You look up from the window. Over there, a curtain suddenly closes.
end
`)

// ================= MARTES =================
S('d3_jepoy', 'jepoy', `
jepoy: Yow. Load po. Fifty. || Yo. Phone load, please. Fifty.
order load:1 pancit:1 pay 100 | Load, fifty. Saka isang pancit. Pang-rank mamaya. || Load, fifty. And one noodles. For ranked games later.
-- May bago siyang cellphone. Hindi pa natatanggal ang plastik ng screen. || He has a new phone. The plastic is still on the screen.
ask 2 -> bye
* Bago 'yan, a. Ganda! || That's new. Nice! -> cp
*! Ikaw ba ang nasa likod ng Balitang Kanto? || Are you the one behind Balitang Kanto? -> page
* Tumulong ka raw kay Lola noong Biyernes. || I heard you helped Lola on Friday. -> tulong
:cp
jepoy/happy: Padala ni Mama galing Dubai! Night mode, lods. Kitang-kita kahit walang ilaw. || My mom sent it from Dubai! Night mode, boss. You can see everything even with no lights.
jepoy: Sa taas ng comshop ako natutulog, e. Ang ganda ng view. Buong kanto. || I sleep above the computer shop. Great view. The whole corner.
jepoy/worried: …Ng langit. View ng langit. || …Of the sky. A view of the sky.
+clue cp
back
:page
jepoy/shock: HA? Hindi! Ano 'yon? Page? Wala akong page. Wala akong FB. Ano'ng FB? || HUH? No! What's that? A page? I don't have a page. I don't have Facebook. What's Facebook?
-- Nasa screen niya ang FB. || Facebook is open on his screen.
+heart jepoy -1
back
:tulong
jepoy/sad: Wala 'yon. Hinawakan ko lang flashlight habang binubuhat siya ni Mang Tonyo. || That was nothing. I just held the flashlight while Mang Tonyo carried her.
jepoy: Binibigyan ako ni Lola mo ng itlog 'pag wala pang padala si Mama. Hindi niya nililista. || Your Lola gives me eggs when Mom's money is late. She never writes it down.
+heart jepoy 1
back
:bye
if clue:cp -> tapos
jepoy/happy: Ay teka, picture-an ko 'yong pusa n'yo. Bagong cellphone! Night mode, kita kahit sa taas ng comshop. Doon ako natutulog. || Oh wait, let me take a pic of your cat. New phone! Night mode works even from up above the computer shop. That's where I sleep.
+clue cp
:tapos
jepoy: Sige, lods. GG. || Okay, boss. GG.
end
`)

S('d3_kap', 'kap', `
kap/happy: Napansin mo ba? Bagong tarpaulin! Labindalawa! Buong kalye! || Did you notice? New posters! Twelve of them! All over the street!
-- “MAG-INGAT NG MABUTI! MALIGAYANG PISTA! – KAP. BOYET.” Mas malaki ang mukha niya kaysa sa santo. || “MAG-INGAT NG MABUTI!” Take good care, says Kap. Boyet. His face is bigger than the saint's.
order softdrink:1 chichirya:2 pay 50 | Isang softdrink, dalawang Tsismaks. Working lunch. || One soda, two Tsismaks. Working lunch.
ask 2 -> bye
* Paano n'yo po binuksan ang lata noong Sabado? || How did you open the tin on Saturday? -> bukas
* Saan po galing ang pambayad sa tarpaulin? || Where did the money for the posters come from? -> tarp
*$ Ikuwento: May bagong cellphone si Jepoy. Mahal. || Tell him: Jepoy has a new phone. An expensive one. -> jepoy
:bukas
kap/happy: Ako mismo! Sa harap ng lahat! Buong-buo pa ang tape, may pirma pa ni Sir. Pinunit ko, parang ribbon cutting! || I did it myself! In front of everyone! The tape was whole, with Sir's signature on it. I ripped it like a ribbon cutting!
kap/worried: Tapos… sinulid. Naka-video pa. Fourteen thousand views. || And then… thread. It's on video, too. Fourteen thousand views.
+clue tape
back
:tarp
kap/angry: Aba. Aba, aba, aba. Ako ba'ng iniimbestigahan mo? || Well. Well, well, well. Are you investigating me?
kap/worried: May… resibo ako. Nasa bahay. Saka na. || I have… a receipt. At home. Some other time.
+set tanong_tarp
back
:jepoy
kap/sly: Ang batang walang trabaho, may bagong cellphone? Noted. || A boy with no job has a new phone? Noted.
-- Isinulat niya sa palad niya. Literal na palad. || He wrote it on his palm. His actual palm.
+rumor jepoy
+heart jepoy -1
+heart kap 1
back
:bye
if clue:tape -> tapos
kap: At para malinaw: ako ang pumunit ng tape noong Sabado. Buo pa 'yon! May pirma pa! Walang nagbukas bago ako! || And let me be clear: I tore that tape on Saturday. It was whole! Signature and all! Nobody opened it before me!
+clue tape
:tapos
kap: Four days, {me}. Tick-tock. Serbisyong may ngiti. || Four days, {me}. Tick-tock. Service with a smile.
end
`)

S('d3_buknoy', 'buknoy', `
buknoy/happy: Pabili po! Suka po saka… ay, toyo. Toyo po! || Hello! Vinegar please and… no, soy sauce. Soy sauce!
order toyo:1 kendi:2 pay 20 | Toyo po. Saka dalawang kendi. Akin 'yong kendi. || Soy sauce, please. And two candies. The candies are mine.
buknoy: Alam ko po 'yong lata na 'yan! || I know that tin!
-- Itinuro niya ang asul na lata sa likod mo. || He's pointing at the blue tin behind you.
choice
* Talaga? Paano? || Really? How? -> paano
* Tsismis din ba 'yan, Buknoy? || Is that gossip too, Buknoy? -> tsismis
:tsismis
buknoy/angry: Hindi po! Nakita ko! || No! I saw it!
goto paano
:paano
buknoy: Dala po ni Sir. Nakasunod po ako, kasi naglalakad kami ni Muning. || Sir was carrying it. I was behind him, because me and Muning were walking.
if heart:buknoy>=3 -> sabi
buknoy/sad: Kaso… sabi ni Mama, huwag daw akong makipag-usap sa inyo. || But… Mama says I'm not supposed to talk to you.
choice
* Bigyan siya ng kendi. Walang kapalit. || Give him a candy. No strings attached. -> kendi
* Okay lang 'yon. Makinig ka sa mama mo. || That's okay. Listen to your mama. -> okay
:okay
-- Kumaway siya nang palihim bago umalis. || He waved in secret before he left.
+heart buknoy 1
end
:kendi
+heart buknoy 1
+money -1
buknoy/happy: Uy! || Yay!
:sabi
buknoy/happy: Tumutunog po 'yong lata! Chika-chika-chika! Parang maraca! || The tin makes a noise! Chika-chika-chika! Like a maraca!
me: Kailan 'yan, Buknoy? || When was this, Buknoy?
buknoy: Noong Huwebes po. May P.E. kami. Kaya naka-shorts ako. || On Thursday. We had P.E. That's why I was in shorts.
+clue kalansing
end
`)

S('d3_sir', 'sir', `
sir: Magandang hapon, {me}. || Good afternoon, {me}.
-- Nakatingin siya sa tarpaulin ni Kapitan. Dumudukot na siya ng pulang bolpen. || He's looking at Kapitan's poster. He is already reaching for the red pen.
sir/angry: “Mag-ingat NANG mabuti.” Labindalawa. Labindalawang mali. || “Mag-ingat NANG mabuti.” Nang! How should one take care? Well! Twelve posters. Twelve mistakes.
order pandesal:2 pay 6 | Dalawang pandesal lang ngayon. Hindi ako masyadong gutom. || Only two pandesal today. I am not very hungry.
sir/worried: At… {me}. Maaari ba akong… magpalista? || And… {me}. May I… put something on the list?
sir/sad: Bigas lang. Isang kilo. Babayaran ko sa a-kinse. || Just rice. One kilo. I will pay on the fifteenth.
-- Tiningnan mo ang listahan. Walang kahit isang utang sa pangalan niya. Kahit kailan. || You check Lola's list. There is no debt under his name. Not one, ever.
+clue tingi
choice
* Opo naman, Sir. Ililista ko. || Of course, Sir. I'll write it down. -> oo
* Kunin n'yo na po. Huwag na ilista. || Just take it, Sir. No need to list it. -> libre
* Pasensya na po, Sir. Bawal po muna. || Sorry, Sir. No credit for now. -> hindi
:oo
+utang sir 52
+heart sir 1
sir/normal: Salamat. Isulat mo nang malinaw. Buong pangalan. || Thank you. Write it clearly. The full name.
end
:libre
+heart sir 1
sir/angry: Hindi. Ilista mo. || No. Write it down.
sir/sad: …Pakiusap. Gusto kong may nakasulat. || …Please. I want it to be written somewhere.
+utang sir 52
end
:hindi
+heart sir -1
sir/normal: Naiintindihan ko. Tama ka. Tama lang. || I understand. You are right. Quite right.
-- Matagal bago siya nakaalis sa bintana. || It took him a long time to leave the window.
end
`)

S('n3', 'tonyo', `
-- 11:20 ng gabi. May kaluskos sa labas. || 11:20 PM. Something rustles outside.
-- Si Mang Tonyo, nakaupo sa gutter. May katabing kulungan ng manok. || It's Mang Tonyo, sitting by the gutter. There's a rooster cage next to him.
-- Bukas ang pinto ng kulungan. Walang laman. || The cage door is open. It's empty.
if heart:tonyo>=3 -> malapit
-- Nang makita ka niya, kinuha niya ang kulungan at naglakad palayo. Hindi siya lumingon. || When he saw you, he picked up the cage and walked away. He didn't look back.
+clue kulungan
end
:malapit
me: Mang Tonyo? Nasaan po si Idol? || Mang Tonyo? Where's Idol? Where's your rooster?
tonyo/sad: Lumipad. || Flew away.
-- Hindi lumilipad nang malayo ang mga manok. Pareho naming alam iyon. || Chickens don't fly far. We both know that.
+clue kulungan
end
`)

// ================= MIYERKULES (ulan) =================
S('d4_bebang', 'bebang', `
bebang/shock: {me}! May nag-text sa akin! Naninindak! || {me}! Somebody texted me! It's a threat!
order kape:1 kandila:1 pay 20 | Kape muna. Nanginginig ako. Saka kandila, lalakas pa raw ang ulan. || Coffee first. I'm shaking. And a candle, they say the rain will get worse.
-- “SI VILLA***** AY MAY UTANG NA P31,200 SA HIRAM-BILIS LOAN. SABIHAN MO SIYA. NASA CONTACTS KA NIYA.” || “VILLA***** OWES P31,200 TO HIRAM-BILIS QUICK LOANS. TELL THEM TO PAY. YOU ARE IN THEIR CONTACTS.”
+fx ping
bebang/angry: Ganyan ang mga 'yan! Tinetext lahat ng kakilala mo hanggang mapahiya ka! || That's how those people work! They text everyone you know until you die of shame!
+clue text
bebang/sly: Pero nabasa mo? VILLA. E 'di VILLAMOR! Si Tonyo! Sinasabi ko na nga ba! || But did you read it? VILLA. That's VILLAMOR! Tonyo! I knew it!
-- Kinuha mo ang listahan ni Lola. Letrang V. Dalawa ang nakasulat. || You take out Lola's list. Letter V. Two names are written there.
-- ANTONIO VILLAMOR. NESTOR VILLANUEVA. || ANTONIO VILLAMOR. NESTOR VILLANUEVA.
+clue names
choice
*$ Baka nga po si Mang Tonyo. || Maybe it is Mang Tonyo. -> tonyo
*! Bilangin po muna natin ang mga bituin. || Let's count the stars first. -> bilang
* Huwag po muna nating ikalat, Aling Bebang. || Let's not spread this yet, Aling Bebang. -> huwag
:tonyo
bebang/sly: 'Di ba?! Aba, kailangan 'tong malaman ng toda. || Right?! Well, the tricycle drivers need to hear this.
-- Lumusong siya sa ulan nang walang payong. Ganoon kahalaga. || She ran into the rain with no umbrella. That's how important it was.
+rumor tonyo
+heart tonyo -1
goto dulo
:bilang
bebang/worried: Bituin? Ano'ng bituin? 'Yong mga… asterisk? Dekorasyon 'yan, 'nak. || Stars? What stars? Those… asterisks? That's just decoration, dear.
+set bilang
+heart bebang 1
goto dulo
:huwag
bebang/sad: …Ang hirap ng hinihingi mo. || …You're asking a lot of me.
bebang/normal: Pero sige. Hanggang bukas. Bukas ng tanghali. Bukas ng umaga. || But fine. Until tomorrow. Tomorrow noon. Tomorrow morning.
+heart bebang 1
:dulo
end
`)

S('d4_lovely', 'lovely', `
lovely/sad: Hi mii. Walang live ngayon. Mahina ang signal 'pag umuulan. || Hi bestie. No live today. The signal's bad when it rains.
order pancit:1 itlog:1 shampoo:1 pay 50 | Pancit, itlog, saka isang shampoo. Isa lang muna. || Noodles, an egg, and one shampoo. Just one for now.
if rumor:lovely -> tsismis
ask 2 -> bye
*! Walang wifi kapag brownout. Paano po kayo nag-live? || There's no wifi in a brownout. How were you live? | ins:liar -> huli
* Mukhang pagod po kayo. Okay lang ba kayo? || You look tired. Are you okay? -> pagod
* May nakakita po ng babaeng kumikinang noong Biyernes. || Someone saw a woman in sparkly clothes on Friday. | flag:babae & !ins:liar -> huli
:huli
lovely/shock: … || …
lovely/sad: Okay. Okay. Hindi ako naka-live. Dumaan ako rito. Uutang sana ako kay Lola Caring. || Okay. Okay. I wasn't live. I came by here. I was going to ask Lola Caring for credit.
lovely/sad: 'Yong stocks ko, inutang ko lang. Walang bumibili. Isinangla ko ang alahas ni Mommy, dalawang araw bago ang brownout. || I borrowed money for my stocks. Nobody's buying. I pawned Mommy's jewelry two days before the brownout.
me: Bakit po hindi n'yo sinabi? || Why didn't you say so?
lovely/angry: Kasi “successful online seller” ako, mii! Sino'ng bibili sa taong nagsasangla? || Because I'm a “successful online seller,” bestie! Who buys from someone who's pawning things?
choice
* Hindi ko po ipagsasabi. || I won't tell anyone. -> lihim
*! May iba pa po ba kayong nakita sa sanglaan? || Did you see anyone else at the pawnshop? -> iba
:lihim
+heart lovely 1
lovely/happy: Thank you. Totoo. Ito, para sa iyo lang: || Thank you. Really. Here, this one's just for you:
goto iba
:iba
lovely/worried: Nandoon si Sir Nestor. Hawak niya 'yong singsing niya. 'Yong pangkasal. || Sir Nestor was there. He was holding his ring. His wedding ring.
lovely/sad: Hindi niya ako pinansin. Nagkunwari kaming hindi magkakilala. Alam mo 'yon? || He didn't say hi. We pretended we didn't know each other. You know how that feels?
+clue sanglaan
back
:pagod
lovely/sad: Ang hirap maging masaya nang apat na oras sa harap ng cellphone. || It's hard to be cheerful for four hours in front of a phone.
lovely/normal: Pero thank you sa pagtatanong. Walang nagtatanong, e. Puro “hm po?” || But thanks for asking. Nobody asks, you know. It's always just “how much?”
+heart lovely 1
back
:tsismis
lovely/angry: Ikaw ba'ng nagkalat na nagsisinungaling ako? Tatlo ang nag-cancel ng order! || Are you the one telling people I'm a liar? Three people canceled their orders!
+heart lovely -1
end
:bye
if clue:sanglaan -> tapos
lovely/worried: Mii… kung may taong nahihiyang umamin, hindi ibig sabihin magnanakaw siya. Ha? || Bestie… if someone's too ashamed to admit a thing, that doesn't make them a thief. Okay?
:tapos
end
`)

S('d4_marivic', 'marivic', `
marivic/worried: Naku, basa ang laylayan. Buti na lang nakabalot ang gown. || Oh no, my hem is soaked. Good thing I wrapped the gown.
order sabon:1 kape:1 pay 50 | Isang sabon, isang kape. Mainit sana. || One soap, one coffee. Hot, please.
choice
*$ Ikuwento: Nagsinungaling si Lovely tungkol sa brownout. || Tell her: Lovely lied about the brownout. | ins:liar & !rumor:lovely -> lovely
* May naisip na po ba kayo tungkol sa didal? || Did you remember anything about the thimble? | flag:nakita_didal -> didal
* May didal po sa lata, may letrang C. Kilala n'yo po ba? || There's a thimble in the tin with a letter C. Do you know it? | !flag:nakita_didal -> bago
* Ano po'ng tingin n'yo kay Mang Tonyo? || What do you think of Mang Tonyo? -> tonyo
:lovely
marivic/worried: Ganoon ba. Umorder pa naman ako sa kaniya ng tela. Ipapakansela ko na muna. || Is that so. And I ordered fabric from her. I'd better cancel it for now.
-- Isang pangungusap lang iyon. Pero parang may naputol. || It was only one sentence. But it felt like something snapped.
+rumor lovely
+heart lovely -1
end
:bago
marivic/worried: C? Parang may naaalala ako. Dalhin mo bukas. Baka 'pag nahawakan ko, maalala ng daliri ko. || C? That reminds me of something. Bring it tomorrow. If I hold it, maybe my fingers will remember.
+heart marivic 1
end
:didal
marivic: Hindi pa. Pero gabi-gabi kong iniisip. Bulaklak ng sampaguita 'yong nakaukit, ano? || Not yet. But I think about it every night. The flower on it is a sampaguita, isn't it?
marivic/normal: Dalhin mo bukas. Baka 'pag nahawakan ko, maalala ng daliri ko. || Bring it tomorrow. If I hold it, maybe my fingers will remember.
+heart marivic 1
end
:tonyo
marivic: Si Tonyo? Umiyak 'yan noong namatay ang aso ng kapitbahay. Hindi niya aso. || Tonyo? He cried when the neighbor's dog died. It wasn't even his dog.
marivic/happy: Hindi 'yan ang klase ng taong kumukuha. 'Yan ang klase ng taong nawawalan. || That's not the kind of man who takes. That's the kind of man who loses.
+heart marivic 1
end
`)

S('d4_tonyo', 'tonyo', `
if rumor:tonyo -> tsismis
tonyo: Pabili. || One order.
order pancit:1 pay 20 | Pancit. Isa ulit. || Noodles. One again.
tonyo/sad: Isa na lang. Isa na lang kumakain. || Just one now. Only one of us eating.
-- Sa listahan ni Lola, laging may kasamang itlog ang pancit niya. Para kay Idol pala ang itlog. || In Lola's list, he always bought an egg with his noodles. So the egg was for Idol, his rooster.
+heart tonyo 1
choice
* Ito po, may payong dito. Hiramin n'yo muna. || Here, we have an umbrella. Borrow it. -> payong
* Ingat po sa daan. || Drive safely. -> ingat
:payong
tonyo/happy: …Ibabalik ko. || …I'll bring it back.
+heart tonyo 1
end
:ingat
tonyo: Mm. || Mm.
end
:tsismis
tonyo/angry: Wala akong pasahero buong araw. || No passengers all day.
tonyo: Alam mo kung bakit? May nagsabing magnanakaw ako. || Know why? Somebody said I'm a thief.
-- Tumutulo ang ulan sa sombrero niya. Hindi siya sumilong. || Rain is dripping from his hat. He won't step under the roof.
choice
* Patawad po. Sa akin po nanggaling. || I'm sorry. It came from me. -> patawad
* Hindi ko po alam kung sino. || I don't know who said it. -> sino
:patawad
tonyo/sad: Alam ko. || I know.
tonyo/normal: Mabuti't sinabi mo. 'Yong iba, hindi umaamin. || Good that you said it. Others don't own up.
+heart tonyo 2
+set umamin
order pancit:1 pay 20 | Pancit. Isa. || Noodles. One.
end
:sino
tonyo/normal: Hindi mo alam. || You don't know.
-- Umalis siya nang hindi bumibili. || He left without buying anything.
+heart tonyo -1
end
`)

S('n4', 'sir', `
-- 12:05 ng hatinggabi. Malakas ang ulan. || 12:05 AM. The rain is pouring.
+fx knock
-- May isiningit sa bintana. Pagbukas mo, wala nang tao. Basang sobre lang. || Something was slipped through the window. When you open it, nobody's there. Just a wet envelope.
-- Sa loob: tatlong libo. Lukot at magkakaiba, parang inipon. || Inside: three thousand pesos. Wrinkled and mixed, as if saved up little by little.
-- At isang pilas ng pad paper. Pulang tinta. || And a torn piece of school paper. Red ink.
-- “Ibabalik ko nang buo. Walang kasalanan si Caring. Patawad.” || “I will pay it all back, nang buo. In full. Caring did nothing wrong. Forgive me.”
+clue sulat
+set sobre
me: Sino ka? || Who are you?
end
`)

// ================= HUWEBES (brownout) =================
S('d5_marivic', 'marivic', `
marivic: Magandang umaga, anak. Nasa iyo pa ba 'yong didal na galing sa lata? || Good morning, dear. Do you still have the thimble from the tin?
order kape:1 pandesal:4 pay 50 | Kape at apat na pandesal. Tapos patingin ako ng didal. || Coffee and four pandesal. Then let me see that thimble.
-- Inilagay mo ang didal sa palad niya. Pumikit siya. Pinaikot ito ng hinlalaki. || You put the thimble in her palm. She closed her eyes. She turned it with her thumb.
marivic/shock: Ay, Diyos ko. || Oh, dear God.
marivic/sad: Ako ang nagpaukit nito. Sampaguita. Dalawampung taon na. || I'm the one who had this engraved. A sampaguita. Twenty years ago.
me: Kay Lola po ba? || For Lola?
marivic/sad: Hindi. Kay Cora. Asawa ni Nestor. Tinuruan ko siyang manahi noong hindi sila magkaanak. || No. For Cora. Nestor's wife. I taught her to sew when they couldn't have children.
marivic: 'Yong gintong sinulid, ginamit ko 'yan sa damit na isinuot niya… noong huli. || And this gold thread, I used it on the dress she wore… the last time.
+clue cora
choice
*! Paano po napunta ang lata ni Ma'am Cora rito? || How did Ma'am Cora's tin end up here? -> paano
* Sinabi n'yo na po ba 'to sa iba? || Have you told anyone else? -> iba
:paano
marivic/worried: Hindi ko alam. At natatakot akong hulaan. || I don't know. And I'm afraid to guess.
+heart marivic 1
goto dulo
:iba
marivic: Ikaw lang. May mga bagay na hindi dapat dumaan sa bibig ni Bebang. || Only you. Some things should never pass through Bebang's mouth.
+heart marivic 1
:dulo
marivic/sad: Anak. Anuman ang malaman mo… dahan-dahan, ha? Parang seda. Kapag hinila mo, mapupunit. || Dear. Whatever you find out… go gently, all right? It's like silk. Pull it, and it tears.
end
`)

S('d5_jepoy', 'jepoy', `
if rumor:jepoy -> tsismis
goto bili
:tsismis
jepoy/angry: Pinatawag ako ni Kap. Pina-explain 'yong cellphone ko. Umiyak si Mama sa video call. || Kap called me in. Made me explain my phone. Mom cried on the video call.
:bili
order softdrink:1 chichirya:1 pay 50 | Softdrink, isang Tsismaks. Init, 'no? Mukhang magba-brownout. || Soda, one Tsismaks. Hot, huh? Feels like a brownout's coming.
choice
*! Ikaw ang Balitang Kanto. Ikaw lang ang may ganoong view. || You're Balitang Kanto. Nobody else has that view. | ins:poster -> huli
* Jepoy, kailangan ko ng tulong. Para kay Lola. || Jepoy, I need help. For Lola. | heart:jepoy>=3 -> tulong
* Kumusta ang rank mo? || How's your rank? -> rank
* May iba ka pa bang kuha noong brownout? || Did you take other photos during the brownout? | !ins:poster -> kuha
:kuha
jepoy/worried: Kuha? Ng ano? Sige, lods, nagla-lobby na kami. || Photos? Of what? Okay, boss, we're in the lobby now.
end
:rank
jepoy/happy: Loss streak, lods. Pero GG lang. || Losing streak, boss. But it's all GG.
-- May gusto siyang sabihin. Hindi niya nasabi. || There's something he wants to say. He couldn't say it.
+heart jepoy 1
end
:huli
jepoy/shock: Shh! Shh shh shh! Huwag kang maingay! || Shh! Shh shh shh! Keep it down!
jepoy/sad: Okay, ako 'yon. Akala ko nakakatulong ako. Tapos inaway nila sa comments ang Lola mo. || Okay, it's me. I thought I was helping. Then they went after your Lola in the comments.
goto photo
:tulong
jepoy/sad: …Ako ang Balitang Kanto. Sorry. Akala ko mahahanap nila 'yong kumuha. || …I'm Balitang Kanto. Sorry. I thought they'd find the person who took it.
:photo
jepoy/worried: May isa pa akong kuha. Hindi ko pinost kasi boring. Lata lang, e. || I have one more photo. I didn't post it because it's boring. It's just a tin.
+fx ping
-- 8:41 PM. Gitna ng brownout. Sa estante sa likod ng counter, sa ilaw ng flashlight: ang lata. || 8:41 PM. The middle of the brownout. On the shelf behind the counter, lit by a flashlight: the tin.
-- Buo ang tape. Kitang-kita ang pirma. || The tape is whole. The signature is perfectly clear.
+clue litrato
+heart jepoy 1
jepoy: Night mode, lods. || Night mode, boss.
end
`)

S('d5_tonyo', 'tonyo', `
tonyo: Pabili. || One order.
if up:bangko -> upo
goto bili
:upo
-- Umupo siya sa bangko. Unang beses. || He sat down on the bench. For the first time ever.
:bili
order pancit:1 kape:1 pay 50 | Pancit. Kape. || Noodles. Coffee.
choice
*! Ibinenta n'yo po si Idol, 'no? || You sold Idol, didn't you? | ins:idol -> idol
* Alam ko pong kayo ang tumulong kay Lola. || I know you were the one who helped Lola. | heart:tonyo>=4 -> idol
* Saan po galing ang pera n'yo, Mang Tonyo? || Where did your money come from, Mang Tonyo? -> pera
* Kumusta po ang pasada? || How's the driving? -> pasada
:pasada
tonyo: Mahina. Pero umaandar. || Slow. Still running.
end
:pera
tonyo/angry: Hindi sa lata. || Not from the tin.
-- Iyon lang. Pero sa kaniya, mahabang paliwanag na iyon. || That was all. But for him, that's a long explanation.
end
:idol
tonyo/shock: … || …
tonyo/sad: Limang libo. Mabait ang nakabili. Sa bukid daw. Hindi isasabong. || Five thousand. Kind buyer. It's a farm. No cockfights.
-- Dumukot siya sa bulsa. Resibo ng ospital. Pangalan ni Lola. BAYAD. || He reached into his pocket. A hospital receipt. Lola's name. PAID.
+clue resibo
me: Kayo po ang nagbayad? || You paid for it?
tonyo/angry: Huwag mong sasabihin sa kaniya. || Don't tell her.
tonyo/sad: Noong nagkasakit ang anak ko, siya ang nagpautang ng gatas. Dalawang taon. Hindi niya ako siningil kahit minsan. || When my kid was sick, she gave us milk on credit. Two years. Never asked for the money once.
+heart tonyo 1
end
`)

S('d5_sir', 'sir', `
+fx brownout
-- Namatay ang ilaw. Sabay-sabay ang “Ayyy!” ng buong kalye. || The lights go out. The whole street goes “Awww!” at the same time.
-- May lumapit sa bintana. May dalang kandila. || Someone comes to the window. With a candle.
sir: Huwag kang mag-alala. Ako lang ito. || Don't worry. It is only me.
order kandila:3 pay 25 | Tatlong kandila. Para sa mga batang nag-aaral. || Three candles. For the children who are studying.
-- Napatingin siya sa listahan mo. Nakabukas. “BAYAD NA NG BUO,” sulat mo. || He glanced at your list. It was open. You had written “BAYAD NA NG BUO,” paid in full.
sir: “Nang buo.” N-A-N-G. || “Nang buo.” N-A-N-G. Paid how? In full.
-- Ang karatula. Ang tarpaulin. Ang listahan. Laging pulang bolpen. || The sign. The poster. The list. Always the red pen.
+clue nang
ask 2 -> bye
* May nagsauli po ng ₱3,000, Sir. || Someone returned ₱3,000, Sir. -> sobre
*! Kailan n'yo po huling nakita ang pera mismo? || When did you last see the money itself, Sir? -> huli
* Ano po ang itinuturo n'yo sa mga bata? || What do you teach the children, Sir? -> turo
:sobre
sir/shock: Ganoon ba. || Is that so.
sir/sad: Kung gayon… may konsensiya pa pala siya. || Then… the thief has a conscience after all.
-- Kumurap ang kandila. O kamay niya ang gumalaw. || The candle flickered. Or it was his hand that moved.
back
:huli
sir/worried: Noong… binilang ko. || When… I counted it.
me: Kailan po 'yon? || When was that, Sir?
sir/worried: Noong binilang ko nang dalawang beses. || When I counted it twice.
-- Hindi iyon ang tanong ko. || That isn't what I asked.
back
:turo
sir/happy: Pang-abay. Kung paano ginawa ang isang bagay. || Adverbs. How a thing is done.
sir/sad: “Lumakad nang tahimik.” “Umuwi nang mag-isa.” || “To walk nang tahimik,” quietly. “To go home nang mag-isa,” alone.
+heart sir 1
back
:bye
sir: Matulog ka nang maaga, {me}. Mukhang pagod ka na sa amin. || Sleep early, {me}. You look tired of all of us.
end
`)

S('n5', 'lola', `
-- 9:30 ng gabi. Wala pa ring kuryente. Tumunog ang cellphone. || 9:30 PM. Still no power. The phone rings.
+fx ring
lola: Apo. Gising ka pa? || Apo. Are you still up?
me: Opo, La. Kumusta po? || Yes, Lola. How are you?
lola/worried: May sasabihin ako. Matagal ko nang iniisip dito. || I have to tell you something. I've been thinking about it in here.
lola/sad: 'Yong lata. Noong ibinigay sa akin ni Nestor… hindi ko binuksan. || The tin. When Nestor gave it to me… I never opened it.
me: Po? || What?
lola/sad: Naka-tape na, e. May pirma na. Bakit ko pa bubuksan? Kay Nestor galing. || It was already taped. Already signed. Why would I open it? It came from Nestor.
lola/worried: Sabi niya, apatnapu't walong libo't limang daan. 'Yon ang isinulat ko. Hindi ko nakita, {me}. || He said forty-eight thousand five hundred. So that's what I wrote. I never saw it, {me}.
lola/sad: Sabi lang. || It was only said.
+clue hindi_binuksan
-- Walang sinuman ang nakakita sa pera. Kahit isa. Lahat, sabi lang. || Nobody saw the money. Not one person. All of it was only said.
end
`)

// ================= BIYERNES =================
S('d6_buknoy', 'buknoy', `
buknoy/happy: Pabili po! May sayaw po kami bukas! Ako po 'yong puno! || Hello! We have a dance tomorrow! I'm the tree!
order chichirya:1 kendi:4 pay 20 | Isang Tsismaks, apat na kendi! Pampalakas po ng puno! || One Tsismaks, four candies! To make the tree strong!
if clue:kalansing -> tapos
buknoy: Dala po ba ni Sir 'yong maraca niya bukas? || Is Sir bringing his maraca tomorrow?
me: Anong maraca? || What maraca?
buknoy: 'Yong asul po! Dala niya papunta rito, bago po 'yong brownout. Chika-chika-chika! || The blue one! He carried it here, before the brownout. Chika-chika-chika!
+clue kalansing
end
:tapos
buknoy: Sabi po ni Sir, ang puno raw, tahimik pero maraming alam. || Sir says a tree is quiet but it knows a lot.
buknoy/worried: Malungkot po siya. Nakita ko. Hindi sabi. || He's sad. I saw it. Nobody told me.
end
`)

S('d6_bebang', 'bebang', `
bebang/sad: …Kape. || …Coffee.
order kape:1 pay 10 | Isa lang. Hindi ako magtatagal. || Just one. I can't stay long.
-- Hindi siya nagtatagal? Si Aling Bebang? || Can't stay long? Aling Bebang?
bebang/sad: Ako ang nagsimula, {me}. 'Yong tungkol sa Lola mo. || I started it, {me}. The thing about your Lola.
bebang: Noong binuksan ang lata, tahimik ang lahat. Sabi ko, “Baka si Caring.” Biro lang. Isang beses. || When they opened the tin, everyone went quiet. I said, “Maybe it was Caring.” Just a joke. Just once.
bebang/sad: Kinabukasan, may nagkuwento sa akin. Si Caring daw. Sigurado raw. Sabi ko, “Kanino mo narinig?” || The next day, someone told me it was Caring. For sure, they said. I asked, “Who told you?”
bebang/sad: Bumalik lang pala sa akin. || It had only come back around to me.
choice
* Puwede n'yo pa pong bawiin. Bukas, sa harap ng lahat. || You can still take it back. Tomorrow, in front of everyone. -> bawi
* Masakit po 'yon, Aling Bebang. || That hurt us, Aling Bebang. -> masakit
*$ Ikuwento: Nakita si Sir Nestor sa sanglaan. || Tell her: Sir Nestor was seen at the pawnshop. | clue:sanglaan -> sir
:bawi
bebang/worried: Sa harap ng lahat? Ako? Walang mikropono? || In front of everyone? Me? Without a microphone?
bebang/happy: …Meron si Kapitan. Sige. || …Kapitan has one. All right.
+set bebang_bawi
+heart bebang 1
end
:masakit
bebang/sad: Alam ko, 'nak. Kaya hindi ako makatulog. || I know, dear. That's why I can't sleep.
+heart bebang 1
end
:sir
bebang/shock: Si… Sir? || S… Sir?
bebang/sad: Bakit mo sa akin sinasabi 'yan? Alam mo naman kung ano ako. || Why would you tell me that? You know what I'm like.
-- Bago magtanghali, alam na ng buong kalye. || By noon, the whole street knew.
+rumor sir
+heart sir -1
end
`)

S('d6_kap', 'kap', `
kap/worried: {me}. Bukas na. Alas-sais ng gabi, dito mismo sa tapat. Nandoon ang lahat. || {me}. It's tomorrow. Six in the evening, right out front. Everyone will be there.
order softdrink:1 pay 20 | Isang softdrink. 'Yong… pinakamalamig. || One soda. The… coldest one.
kap/angry: May petisyon na. Tatlumpung pirma. Gusto nilang isara ang tindahan. || There's a petition. Thirty signatures. They want this store closed.
if flag:tanong_tarp -> resibo
goto tanong
:resibo
kap/sad: At heto. Hinanap ko. Resibo ng tarpaulin. Sariling pera ko 'yan. Pati 'yong mali. || And here. I found it. The receipt for the posters. That's my own money. The mistakes too.
+clue tarp
+heart kap 1
:tanong
choice
* Darating po ako. May sasabihin ako. || I'll be there. I have something to say. -> darating
*! Sino po'ng nakakita ng pera bago ang brownout? || Who actually saw the money before the brownout? -> nakita
:darating
kap: Siguraduhin mo, ha. Kapag nagturo ka ng tao, hindi mo na 'yan mababawi. || Be sure, okay? Once you point at someone, you can't take it back.
end
:nakita
kap/worried: Si Sir Nestor. Siya ang ingat-yaman. Siya ang nagsabi… || Sir Nestor. He's the treasurer. He's the one who said…
kap/shock: Teka. Ako, wala akong nakita. Sabi lang niya. Sabi lang din ng secretary ko. || Wait. I didn't see anything. He told me. And my secretary told me too.
-- Dalawang magkaibang bagay ang “alam ko” at “sabi sa akin.” Ngayon lang yata niya naisip. || “I know” and “I was told” are two different things. He may be thinking about that for the first time.
+heart kap 1
end
`)

S('d6_jepoy', 'jepoy', `
if clue:litrato -> tapos
jepoy/sad: Lods. Hindi na ako makatulog. May aaminin ako. || Boss. I can't sleep anymore. I have to confess something.
jepoy: Ako ang Balitang Kanto. At may isa pa akong kuha. Hindi ko pinost. Lata lang kasi. || I'm Balitang Kanto. And I have one more photo. I never posted it. It's just a tin.
+fx ping
-- 8:41 PM. Gitna ng brownout. Nasa estante sa likod ng counter ang lata. Buo ang tape. Kita ang pirma. || 8:41 PM. The middle of the brownout. The tin is on the shelf behind the counter. Tape whole. Signature clear.
+clue litrato
order pancit:1 pay 20 | Isang pancit. Pampagising ng konsensiya. || One noodles. To wake up my conscience.
end
:tapos
jepoy: Dinelete ko na 'yong post. Dapat noong una pa lang. || I deleted the post. Should've done it from the start.
order pancit:1 itlog:1 pay 50 | Pancit saka itlog. Bayad ako ngayon, ha. Ilista mo sa akin 'yong mga dati. || Noodles and an egg. I'm paying today, okay? Put all the old ones on my list.
jepoy/happy: Bukas, naka-live ako. Para nakikita ng lahat. Walang edit. || Tomorrow I'll be live. So everyone can see. No edits.
+heart jepoy 1
end
`)

S('d6_sir', 'sir', `
if rumor:sir -> alam
sir: Magandang gabi. || Good evening.
goto bili
:alam
sir/sad: Narinig ko na ang usap-usapan. Mabilis ang mga salita rito. Mas mabilis kaysa sa akin. || I have heard the talk. Words travel fast here. Faster than I do.
:bili
order pandesal:1 pay 3 | Isang pandesal. || One pandesal.
-- Isa. || One.
sir/normal: Kumusta ang Lola mo? || How is your Lola?
me: Uuwi na po siya bukas. || She's coming home tomorrow.
sir/happy: Mabuti. Mabuti naman. || Good. That is good.
sir/sad: Pakisabi sa kaniya… || Please tell her…
-- Hindi niya itinuloy. || He didn't finish.
sir: Bukas na lang. Magandang gabi, {me}. Umuwi ako nang… hindi. Uuwi na ako. || Tomorrow, then. Good evening, {me}. I went home… no. I am going home.
-- Unang beses mong narinig si Sir na magkamali ng salita. || It's the first time you've heard Sir get his words wrong.
end
`)

// ----- Friday night: one visit.  -----
S('v_tonyo', 'tonyo', `
-- Nasa garahe si Mang Tonyo. Pinupunasan ang tricycle. May nakasabit pang pangalan: IDOL. || Mang Tonyo is in his garage, wiping down the tricycle. A name still hangs on it: IDOL.
if clue:resibo -> alam
tonyo: Bakit. || What.
me: Kayo po ba ang kumuha ng pera? || Did you take the money?
tonyo/sad: Hindi. Ibinenta ko si Idol. Heto ang resibo. Ospital ng Lola mo. || No. I sold Idol. Here's the receipt. Your Lola's hospital bill.
+clue resibo
tonyo: Huwag mong sasabihin sa kaniya. || Don't tell her.
-- Mali ang pinuntahan mo. Pero hindi sayang. || You came to the wrong house. But it wasn't a waste.
end
:alam
tonyo/happy: Upo ka. May kape. || Sit. There's coffee.
tonyo: Bukas, nasa likod mo ako. Malaki ako. Kita ako. || Tomorrow I'm standing behind you. I'm big. They'll see me.
end
`)
S('v_lovely', 'lovely', `
-- Walang ring light. Walang kolorete. Si Lovely lang, at mga kahong hindi mabenta. || No ring light. No makeup. Just Lovely, and boxes that won't sell.
if clue:sanglaan -> alam
lovely/sad: Hindi ako naka-live noong brownout. Uutang sana ako sa Lola mo. Isinangla ko ang alahas ni Mommy dalawang araw bago 'yon. || I wasn't live in the brownout. I wanted to ask your Lola for credit. I pawned Mommy's jewelry two days before.
lovely/worried: Nandoon din si Sir Nestor. Hawak 'yong singsing niya. Pareho kaming nagkunwaring wala. || Sir Nestor was there too, holding his ring. We both pretended not to see.
+clue sanglaan
end
:alam
lovely/happy: Ikaw pa lang ang nakakakita ng totoong bahay ko. Huwag mong i-screenshot. || You're the first one to see my real house. Don't screenshot it.
lovely/sad: 'Yong taong hinahanap mo, mii… baka katulad ko lang. Nahihiya. || The person you're looking for, bestie… maybe they're just like me. Ashamed.
end
`)
S('v_marivic', 'marivic', `
-- Nakasabit ang gown. Asul at ginto. Tapos na. || The gown is hanging up. Blue and gold. Finished.
marivic/happy: Maganda, ano? Kahit walang bayad. || Lovely, isn't it? Even if nobody pays for it.
marivic/sad: Ang tanong, anak, hindi “sino ang kumuha.” Kailan ba talaga may nakakita ng pera? || The question, dear, isn't “who took it.” When did anyone really see the money?
-- Tahimik lang ang makina. || The sewing machine is silent.
end
`)
S('v_jepoy', 'jepoy', `
-- Nasa itaas ng comshop. Kita nga ang buong kanto. || Up above the computer shop. You really can see the whole corner.
jepoy: Tinitingnan ko 'yong video ni Kap noong Sabado. Buo talaga 'yong tape, lods. Walang gasgas. || I'm watching Kap's video from Saturday. That tape was whole, boss. Not a scratch.
jepoy/worried: E 'di kailan binuksan? || So when was it opened?
end
`)
S('v_kap', 'kap', `
-- Nakapambahay si Kapitan. May nakasabit na tarpaulin, ginawang kurtina. || Kapitan is in his house clothes. One of his posters is now a curtain.
kap/sad: Hindi ako ang kumuha, {me}. Pero ako ang dapat humingi ng resibo noong una pa lang. || I didn't take it, {me}. But I should have asked for a receipt from the start.
kap/worried: Nahiya ako. Si Sir 'yon, e. Naging teacher ko. || I was too shy. It's Sir, you know? He was my teacher.
+heart kap 1
end
`)
S('v_bebang', 'bebang', `
-- Mag-isa si Aling Bebang. Bukas ang TV, walang tunog. Dalawang upuan, isa lang ang gamit. || Aling Bebang is alone. The TV is on with no sound. Two chairs, only one of them used.
bebang/sad: Alam mo kung bakit ako laging nasa kanto? Kasi rito, walang nagsasalita. || You know why I'm always at the corner? Because in here, nobody talks.
bebang/happy: Dito ka muna. Kahit walang tsismis. || Stay a while. Even without gossip.
+heart bebang 1
end
`)
S('v_sir', 'sir', `
-- Bukas ang ilaw sa sala. Dalawang tasa sa mesa. Isa lang ang may laman. || The living room light is on. Two cups on the table. Only one is full.
sir/normal: {me}. Gabi na. Kape? || {me}. It is late. Coffee?
if core:3 -> alam
me: Sir… may alam po ba kayo tungkol sa pera? || Sir… do you know something about the money?
sir/worried: Marami akong alam. Kulang lang sa lakas ng loob. || I know many things. I only lack the courage.
-- Naghintay siya. Parang gusto niyang ituloy mo. Pero kulang pa ang hawak mo. || He waited, as if he wanted you to go on. But you don't have enough yet.
sir/sad: Matulog ka na. Bukas, sabihin mo lang kung ano ang totoo. || Go and sleep. Tomorrow, just say what is true.
+set muntik
end
:alam
me: Sir. Alam ko na po. || Sir. I know.
-- Hindi siya nagulat. Ibinaba niya ang tasa nang dahan-dahan. || He wasn't surprised. He set his cup down, very slowly.
sir/sad: Alin ang nagsabi sa iyo? || Which one told you?
choice
* “Nang buo,” Sir. Pulang tinta. || “Nang buo,” Sir. In red ink. | ins:teacher -> nang
* Ang didal po ni Ma'am Cora. || Ma'am Cora's thimble. | ins:cora -> cora
* Hindi po kumakalansing ang papel. || Paper doesn't rattle. | ins:never -> never
* Limang bituin. Villanueva. || Five stars. Villanueva. | ins:villa -> villa
* Buo ang tape. Walang nagbukas. || The tape was whole. Nobody opened it. | ins:sealed -> sealed
:nang
sir/happy: Tatlumpu't apat na taon kong itinuro 'yan. Isang estudyante lang pala ang makikinig. || Thirty-four years I taught that word. It seems one student was listening.
goto kuwento
:cora
sir/sad: Hindi ko namalayang naiwan 'yon doon. Hinanap ko nang ilang gabi. || I didn't notice I had left it in there. I looked for it for many nights.
goto kuwento
:never
sir/sad: Lata 'yon ni Cora. Hindi ko nakayang alisin ang laman. || That was Cora's tin. I could not bear to take her things out.
goto kuwento
:villa
sir/sad: Pati ba kay Bebang, nag-text sila? Diyos ko. || So they even texted Bebang? Dear God.
goto kuwento
:sealed
sir/sad: Oo. Ako lang ang nagsara. Ako lang ang puwedeng magbukas. || Yes. I alone closed it. I alone could have opened it.
:kuwento
sir/sad: Matagal sa ospital si Cora. Walong buwan na siyang wala, may sinisingil pa rin sila. Ang pensiyon ko, “under process” pa rin. || Cora was in the hospital for a long time. She has been gone eight months, and they still send bills. My pension is still “under process.”
sir: Umutang ako sa cellphone, pambili ng gamot niya. Limang libo. Naging tatlumpu. Tapos tinext nila ang mga dati kong estudyante. || I borrowed on my phone to buy her medicine. Five thousand. It became thirty. Then they texted my old students.
sir/sad: Sa ospital ko ibinayad ang pondo. Hihiramin ko lang sana. Darating ang pensiyon bago ang pista. 'Yon ang sabi. || I paid the hospital with the fund. I only meant to borrow it. The pension would come before the fiesta. So they said.
me: Sabi lang po. || They only said.
sir/sad: …Oo. Sabi lang. || …Yes. They only said.
sir/worried: Noong bumagsak si Caring, nandoon ako sa dilim. Alam mo ang una kong naisip? || When Caring collapsed, I was there in the dark. Do you know what I thought of first?
sir/sad: Hindi “tulungan siya.” Ang naisip ko: “Ang lata.” || Not “help her.” I thought: “The tin.”
sir/sad: 'Yon ang hindi ko mapatawad. Hindi ang pera. || That is what I cannot forgive. Not the money.
-- Ang tagal bago may nagsalita. || It was a long time before anyone spoke.
+set nagtapat
choice
* Bukas po, Sir. Kayo ang magsabi. Sasamahan ko kayo. || Tomorrow, Sir. You tell them. I'll stand with you. -> sama
* Bukas, sasabihin ko sa lahat ang totoo. Para kay Lola. || Tomorrow I'll tell everyone the truth. For Lola. -> sabi
* Walang makakaalam, Sir. Ako na po ang bahala. || No one will know, Sir. I'll take care of it. -> lihim
:sama
sir/worried: Sa harap nilang lahat? || In front of all of them?
me: Tinuruan n'yo po silang magsabi ng totoo. Halos lahat sila. || You taught them to tell the truth. Almost every one of them.
sir/sad: …Alas-sais, kamo? || …Six o'clock, you said?
+set plano_sama
end
:sabi
sir/normal: Tama ka. Karapatan niya 'yon. || You are right. She deserves that.
-- Tumango siya. Parang matagal na niyang hinihintay ang marka niya. || He nodded, like someone who has waited a long time for his grade.
+set plano_sabi
end
:lihim
sir/shock: Hindi. {me}, hindi mo alam ang bigat ng… || No. {me}, you don't know how heavy it is to…
me: Alam ko po. May listahan kami. || I do know. We keep a list.
-- Umiyak siya nang walang tunog. Maingat, gaya ng lahat ng ginagawa niya. || He cried without a sound. Carefully, the way he does everything.
+set plano_lihim
end
`)

// ================= SABADO =================
S('d7_buknoy', 'buknoy', `
buknoy/happy: Puno na po ako! || I'm a tree now!
-- Nakabalot siya ng berdeng crepe paper. May nakadikit na totoong dahon. || He's wrapped in green crepe paper. Real leaves are stuck to it.
order kendi:5 pay 5 | Limang kendi po. Eksakto po 'yan, binilang ko nang dalawang beses! || Five candies, please. It's exact, I counted it twice!
-- “Binilang nang dalawang beses.” Kanino kaya niya natutuhan iyon. || “Counted it twice.” I wonder who he learned that from.
end
`)
S('d7_marivic', 'marivic', `
marivic/happy: Tapos na ang gown. Bagay na bagay. || The gown is done. It fits her perfectly.
order kandila:4 softdrink:2 pay 100 | Apat na kandila, dalawang softdrink. Para sa prusisyon. || Four candles, two sodas. For the procession.
marivic/normal: Handa ka na ba mamaya? || Are you ready for later?
choice
* Opo. Alam ko na po ang totoo. || Yes. I know the truth now. -> oo
* Hindi ko po alam. Natatakot ako. || I don't know. I'm scared. -> takot
:oo
marivic: Alam mo ang totoo. Mabuti. Ngayon, piliin mo kung paano mo ito sasabihin. || You know the truth. Good. Now choose how you're going to say it.
end
:takot
marivic/happy: Mabuti 'yan. 'Yong mga siguradong-sigurado, sila ang nakakasakit. || That's good. It's the people who are completely sure who do the hurting.
end
`)

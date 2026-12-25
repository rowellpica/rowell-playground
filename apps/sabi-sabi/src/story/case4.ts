// Case 4: The Third Bracelet. The spoilers are in docs/CASES.md. You, Tala, Bea, Dani and Mira are all twenty here.
// The game asks if you are a man or a woman. A woman meets Teo, Ben, Dan and Miro instead: names swap by themselves (src/i18n.ts), other words are written {girl/boy}.
import type { CharId, State } from '../types'
import { has, heart, parseScene, type Scene } from '../engine'
import { L, makeCase } from './case'

const scenes: Record<string, Scene> = {}
const S = (id: string, who: CharId, src: string) => { scenes[id] = parseScene(id, who, src) }

// ================= LUNES =================
S('l1_lola', 'lola', `
lola/happy: Dalawampu ka na, apo, at tulog ka pa rin nang nakatayo. || You're twenty, apo, and you still sleep standing up.
lola/worried: Ito ang gigising sa 'yo. May humukay kagabi sa ilalim ng mangga natin. || This will wake you up. Last night someone dug under our mango tree.
me: Sa mangga? Nandoon po ang kahong ibinaon namin ni Tala! || The mango tree? That's where Tala and I buried our box!
lola: Walong taon kayo noon. “Bubuksan sa 2026,” sabi n'yo. May nauna sa inyo. || You were eight. “To be opened in 2026,” you said. Someone got there first.
-- Isang hukay lang. Malinis. Alam na alam kung saan. || There's only one hole. It's neat. Whoever dug it knew exactly where.
lola: Alas-nuwebe, nagdidilig pa ako roon. Mga 9:40, may narinig akong pala. || At nine I was still watering out there. Around 9:40, I heard a shovel.
+clue l_hukay
me: Sino po ang maghuhukay ng mga lumang laruan? || Who would dig up old toys?
lola/worried: Depende, apo. Ano ba ang nabaon kasama ng mga laruan? || That depends, apo. What got buried along with the toys?
`)
S('l1_mira', 'mira', `
mira/happy: Hi. Bukas na ba kayo? Kami 'yong bagong lipat sa tapat. Kahapon lang. Ako si Mira. || Hi. Are you open? We just moved in across the street. Only yesterday. I'm Mira.
-- Nakalimutan mo kung magkano ang kape. Nakalimutan mo kung ano ang kape. || You forgot how much coffee costs. You forgot what coffee is.
order kape:2 pandesal:5 pay 50 | Dalawang kape, limang pandesal. Okay ka lang? || Two coffees, five pandesal. Are you okay?
choice
* Welcome sa kalye namin. Ako si {me}. || Welcome to our street. I'm {me}. -> bati
* Kape. Oo. Mainit 'yan. Gaya ng… kape. || Coffee. Yes. It's hot. Like… coffee. -> kape
:bati
mira/happy: {me}. Bagay sa 'yo. || {me}. It suits you.
+heart mira 1
goto bago
:kape
mira/happy: Salamat sa babala. || Thanks for the warning.
+heart mira 1
:bago
mira: Unang beses ko rito. Wala akong kakilala. Wala pa. || It's my first time here. I don't know anyone. Not yet.
+clue l_bago
-- Bago siya umalis, lumingon siya. Isang segundo lang. Binilang mo. || Before {she/he} left, {she/he} looked back. Just for a second. You counted.
`)
S('l1_tala', 'tala', `
tala/sly: Nakita ko 'yon. Nakanganga ka. || I saw that. Your mouth was open.
-- Si Tala. Magkaibigan na kayo mula noong pareho kayong walang ngipin sa harap. || Tala. You've been friends since you were both missing your front teeth.
order softdrink:1 kendi:4 pay 50 | Isang softdrink, apat na kendi. At dignidad mo, kung may natira pa. || One soda, four candies. And your dignity, if there's any left.
tala/worried: Narinig mo na ang tungkol sa kahon? Ako raw ang humukay. Ako lang daw ang nakakaalam. || Did you hear about the box? They say I dug it up. They say only I knew about it.
ask 2 -> bye
*! May iba pa bang nakaalam? || Did anyone else know? -> iba
* Naaalala mo pa ba ang laman? || Do you remember what was in it? -> laman
* Kumusta ang sayaw sa Biyernes? || How's Friday's dance coming along? -> sayaw
:iba
tala/worried: Ang tagal na n'on, {me}. Tayong dalawa na lang ang natira. || It was so long ago, {me}. We're the only two left.
-- “Natira,” sabi niya. Hindi “tayo lang.” || “Left,” {she/he} said. Not “it was only us.”
back
:laman
tala/happy: Holen mo. Trumpo ko. Isang drowing. At kung ano-anong makintab na pinulot mo. || Your marble. My spinning top. A drawing. And every shiny thing you ever picked up.
back
:sayaw
tala/happy: May ilaw, may banda, at kailangan mo ng kapareha. Hindi ako nagyayaya. Nagpapaalala lang. || There'll be lights and a band, and you'll need a partner. I'm not asking. I'm just reminding you.
+heart tala 1
back
:bye
tala: Sabihin mo sa kanila na hindi ako, ha. || Tell them it wasn't me, okay?
end
`)
S('l1_bebang', 'bebang', `
bebang/sly: Kape. At upo ka, may teorya ako. || Coffee. And sit down, I have a theory.
order kape:1 pandesal:3 pay 20 | Kape at tatlong pandesal. Mahaba 'to. || Coffee and three pandesal. This is a long one.
bebang/happy: Kahapon ng hapon, may lumipat na {magandang dalaga/guwapong binata}. Kagabi, may hukay. Si Tala raw. SELOS! || Yesterday afternoon a {pretty young lady/handsome young man} moves in. Last night, a hole. They say it was Tala. JEALOUSY!
+clue l_tala_raw
choice
*! Ano po ang kinalaman ng selos sa hukay? || What does jealousy have to do with a hole? -> lohika
*$ Ikuwento: Kahapon lang din dumating ang bagong pamilya. || Tell her: The new family only got here yesterday, too. -> tsismis
* Kaibigan ko po si Tala. || Tala is my friend. -> kaibigan
:lohika
bebang/worried: E… inilibing niya ang… hinukay niya ang… sandali, maganda 'to kanina sa isip ko. || Well… {she/he} buried {her/his}… {she/he} dug up the… wait, this was so good in my head.
+heart bebang 1
end
:tsismis
bebang/shock: Oo nga! Trak sa hapon, pala sa gabi! {me}, may talento ka! || That's right! A truck by day, a shovel by night! {me}, you have a gift!
+rumor mira
+heart mira -1
end
:kaibigan
bebang/sly: 'Yan mismo ang problema niya, 'nak. || That's exactly {her/his} problem, dear.
+heart tala 1
end
`)
S('l1_kap', 'kap', `
kap/angry: Protektado ang manggang 'yan! May plake! Sesementuhan ko na sana ang paligid niyan ngayon! || That mango tree is protected! It has a plaque! I was going to cement around it today!
order softdrink:1 chichirya:1 pay 50 | Softdrink at Tsismaks. Stressed ako. || A soda and Tsismaks. I'm stressed.
kap/worried: May isa pa. Ako ang pipirma sa scholarship ni Tala. Biyernes ang huling araw. || There's another thing. I have to sign Tala's scholarship papers. Friday is the last day.
kap/sad: Hindi ako makakapirma kung siya ang sumira sa puno ng barangay. || I can't sign if {she/he}'s the one who damaged the barangay's tree.
choice
*! Sino po ang may alam na sesementuhan n'yo? || Who knew you were going to cement it? -> semento
* Hindi po si Tala 'yon. || It wasn't Tala. -> tala
:semento
kap: Lahat! Nakapaskil sa poste mula pa noong Sabado! May mukha ko! || Everyone! It's been on the lamp post since Saturday! With my face on it!
end
:tala
kap/worried: Sana nga. Magdala ka ng patunay sa sayaw. Biyernes, alas-sais. || I hope so. Bring me proof at the dance. Friday, six o'clock.
+heart tala 1
end
`)
S('l_n1', 'lola', `
-- 11:15 ng gabi. May kumatok. Dalawang beses. Mahina. || 11:15 PM. Someone knocks. Twice. Softly.
+fx knock
-- Walang tao. May sobre sa bintana. Sa loob, ang asul mong holen. Labindalawang taon mo na 'tong hindi nakikita. || Nobody's there. There's an envelope at the window. Inside is your blue marble. You haven't seen it in twelve years.
-- “Hindi ako magnanakaw. Isasauli ko ang lahat. Isa lang ang kailangan ko.” || “I'm not a thief. I'll return everything. There's only one thing I need.”
-- “P.S. Ganoon ka pa rin tumawa. Sana hindi na magbago.” || “P.S. You still laugh the same way. I hope that never changes.”
+clue l_liham
me: Sino ka? || Who are you?
end
`)

// ================= MARTES =================
S('l2_dani', 'dani', `
dani/happy: {me}! SALO! || {me}! CATCH!
-- May lumipad na bola. Nasalo mo. Ng mukha mo. || A volleyball flew at you. You caught it. With your face.
dani/shock: Sorry! Kaliwa kasi! Hindi nila nakikita 'yang paparating! || Sorry! It's my left hand! Nobody ever sees it coming!
+clue l_dani
order itlog:4 softdrink:2 pay 100 | Apat na itlog, dalawang softdrink. Protina at saya. || Four eggs, two sodas. Protein and joy.
-- Puno ng putik ang sapatos niya. May pala sa likod ng motor niya. || {Her/His} shoes are covered in mud. There's a shovel on the back of {her/his} motorbike.
+clue l_putik
choice
*! Para saan ang pala? || What's the shovel for? -> pala
* Turuan mo naman akong sumalo. || Teach me how to catch, then. -> turo
:pala
dani/worried: Pala? Anong pala? Ah, 'yang… pala. Wala. Bawal kong sabihin. Bye! || Shovel? What shovel? Oh, that… shovel. Nothing. I'm not allowed to say. Bye!
end
:turo
dani/happy: Araw-araw, alas-singko. Magdala ka ng yelo. Para sa mukha mo. || Every day, five o'clock. Bring ice. For your face.
+heart dani 1
end
`)
S('l2_bea', 'bea', `
bea: Magandang umaga. Tatlong minuto lang ang break ko. Ipakita mo ang liham. || Good morning. My break is three minutes long. Show me the letter.
me: Paano mo nalamang may liham? || How did you know there's a letter?
bea: Hawak mo. Baligtad. Labinlimang minuto na. || You're holding it. Upside down. You have been for fifteen minutes.
order kape:1 pay 10 | Kape. Walang asukal. Walang usapan. || Coffee. No sugar. No small talk.
-- Si Bea. Una sa klase mula pa noong unang araw. Inilapit niya ang papel sa salamin niya. || Bea. First in your class since the first day. {She/He} held the paper close to {her/his} glasses.
bea/sly: May bahid ang tinta, pakanan. Sumunod ang kamay sa sariwang sulat. Kaliwete ang sumulat nito. || The ink is smeared to the right. The hand followed the wet writing. Whoever wrote this is left-handed.
+clue l_mantsa
-- May nakausling pad sa bag niya. Kulay krema. May guhit na bulaklak sa sulok. Kapareho ng liham. || There's a writing pad sticking out of {her/his} bag. Cream, with a flower in the corner. The same as the letter.
+clue l_papel
choice
*! Bea, bakit pareho kayo ng papel? || Bea, why do you have the same paper? -> papel
* Ang galing mo talaga. || You're really amazing. -> galing
:papel
bea/shock: Sampung piso 'yan sa bookstore. Apatnapu ang bumili. Isa lang ako sa… bakit ako namumula? Mainit. Bye. || It's ten pesos at the bookstore. Forty people bought one. I'm just one of… why am I blushing? It's hot. Bye.
end
:galing
bea/worried: Alam ko. Pero… pakiulit. Para sa record. || I know. But… say it again. For the record.
+heart bea 1
end
`)
S('l2_mira', 'mira', `
-- Umakyat si Mira sa tindahan. Sira ang ikatlong baitang. Lahat ng bago rito, natatapilok doon. || Mira came up the store steps. The third one is broken. Everyone who's new here trips on it.
-- Nilaktawan niya iyon nang hindi tumitingin. Ganoon din kahapon, sa unang punta niya. || {She/He} stepped right over it without looking. {She/He} did the same yesterday, on {her/his} very first visit.
+clue l_baitang
mira/happy: Shampoo, at saka… ano 'yang listahan? || Shampoo, and… what's that list?
order shampoo:2 sabon:1 pay 50 | Dalawang shampoo, isang sabon. || Two shampoos, one soap.
me: Listahan ng sasayaw sa Biyernes. Kay Tala 'yan. || It's the sign-up sheet for Friday's dance. It's Tala's.
-- Nagsulat siya ng “Mira.” Kaliwang kamay. May naiwang tinta sa gilid ng palad niya. || {She/He} wrote “Mira.” With {her/his} left hand. It left ink along the side of {her/his} palm.
+clue l_kaliwa
choice
* Isulat ang pangalan mo sa tabi ng kaniya. || Write your name next to {hers/his}. -> tabi
*! Parang kabisado mo na ang hagdan namin. || You seem to know our steps by heart. -> hagdan
:tabi
mira/happy: Magkatabi na tayo. Sa papel. || Now we're side by side. On paper.
+heart mira 1
end
:hagdan
mira/shock: Ha? Ah… mahaba lang ang binti ko. || Huh? Oh… I just have long legs.
-- Hindi mahaba ang binti niya. || {She/He} does not have long legs.
end
`)
S('l2_tonyo', 'tonyo', `
tonyo: Pancit. Masakit ang likod. || Noodles. My back hurts.
order pancit:2 pay 50 | Dalawang pancit. || Two noodles.
tonyo: Ako ang nagbuhat ng gamit ng bagong lipat. Apatnapung kahon. || I carried the new family's things. Forty boxes.
tonyo/worried: May isa. Ginuhitan ng pentel ang pangalan, pero nabasa ko. “R. SALCEDO.” Parang narinig ko na 'yon. || On one, the name was crossed out in marker. I could still read it. “R. SALCEDO.” I've heard that before.
+clue l_kahon
me: Alonzo po ang apelyido nila, 'di ba? || Their last name is Alonzo, isn't it?
tonyo: Tinanong ko. “Hiram lang ang kahon,” sabi ng tatay. Hindi siya tumingin sa akin. || I asked. “It's a borrowed box,” the father said. He didn't look at me.
end
`)
S('l_n2', 'jepoy', `
-- 10:40 ng gabi. Umilaw ang cellphone. || 10:40 PM. Your phone lights up.
+fx ping
-- BALITANG KANTO: “SINO ANG PARA KAY {me}? BUMOTO NA.” Apat ang pagpipilian. Nangunguna ang “WALA.” || BALITANG KANTO: “WHO'S THE ONE FOR {me}? VOTE NOW.” There are four choices. “NOBODY” is winning.
+fx knock
-- May bagong sobre sa bintana. Isang lumang drowing. Tatlong batang magkakahawak-kamay sa ilalim ng mangga. || There's a new envelope at the window. An old drawing. Three children holding hands under the mango tree.
-- May pulseras ang bawat isa. Pula. Asul. Dilaw. Kumupas na ang mga pangalan sa ilalim. || Each of them is wearing a bracelet. Red. Blue. Yellow. The names underneath have faded.
-- “Noong umalis kami, ibinigay mo sa akin ang huli mong ice candy. Tunaw na. 'Yon pa rin ang pinakamasarap.” || “The day we left, you gave me your last ice candy. It had already melted. It's still the best one I ever had.”
+clue l_guhit
me: Tatlo? Tatlo pala kami? || Three? There were three of us?
end
`)

// ================= MIYERKULES =================
S('l3_tala', 'tala', `
tala/worried: Ang lakas ng ulan. Pabili ng… ano 'yang hawak mo? || It's pouring. Can I get a… what's that you're holding?
order pandesal:4 kape:1 pay 50 | Apat na pandesal at kape. Huwag mong itago ang papel. || Four pandesal and a coffee. Don't hide that paper.
-- Matagal niyang tiningnan ang drowing. Hinawakan niya ang pulang sinulid sa pulso niya. Kupas na. || {She/He} looked at the drawing for a long time. {She/He} touched the red thread on {her/his} wrist. It's faded now.
tala/sad: Pula ako. Asul ka. Akala ko, nakalimutan mo na siya. || I was red. You were blue. I thought you'd forgotten {her/him}.
me: Sino ang dilaw? || Who was yellow?
tala/sad: Yumi. 'Yon ang tawag natin sa kaniya. Isang gabi, wala na sila. Sabi ng matatanda, huwag nang magtanong. || Yumi. That's what we called {her/him}. One night they were gone. The grown-ups told us not to ask.
choice
*! Alam mo kung sino ang humukay, 'no? || You know who dug it up, don't you? -> alam
* Nasa aparador ko pa ang asul. || I still have the blue one in my drawer. -> asul
:alam
tala/sad: Huwag mo akong papiliin, {me}. Matagal na akong marunong manahimik. || Don't make me choose, {me}. I've known how to keep quiet for a long time.
end
:asul
tala/happy: Talaga? Itinago mo? || Really? You kept it?
-- Humigop siya ng kape para hindi mo makita ang mukha niya. || {She/He} drank {her/his} coffee so you wouldn't see {her/his} face.
+heart tala 1
end
`)
S('l3_sir', 'sir', `
sir: Magandang hapon. Isang kandila. Mawawalan yata tayo ng ilaw. || Good afternoon. One candle. I believe we are about to lose power.
order kandila:2 pay 20 | Dalawa na pala. Nagtuturo ang ulan. || Make it two. The rain teaches caution.
me: Sir, may kilala po ba kayong Salcedo? || Sir, do you know anyone named Salcedo?
sir/sad: Matagal ko nang hindi naririnig ang pangalang iyan. Si Ruben. Siya ang humawak ng pera para sa bomba ng tubig. || I have not heard that name in a long time. Ruben. He held the money for the water pump.
sir/sad: Dalawampung libo. Walang dumating na bomba. Sabi ng lahat, itinakbo niya. Wala siyang maipakitang resibo. || Twenty thousand pesos. No pump ever came. Everyone said he had stolen it. He had no receipt to show.
sir: Umalis sila isang gabi, kasama ang asawa at anak niyang walong taon. Labindalawang taon na ang nakalipas. || They left one night, with his wife and their eight-year-old child. That was twelve years ago.
+clue l_ruben
choice
*! May nakakita po ba na kinuha niya? || Did anyone see him take it? -> nakita
* Naniwala po ba kayo? || Did you believe it? -> kayo
:nakita
sir/sad: Walang nakakita. Ngunit sigurado ang lahat. Iyon ang pinakamapanganib na uri ng katiyakan. || Nobody saw. But everybody was sure. That is the most dangerous kind of certainty.
end
:kayo
sir/sad: Hindi ako nagsalita. Matagal kong inakala na iba iyon sa paniniwala. || I said nothing. For years I thought that was different from believing it.
end
`)
S('l3_dani', 'dani', `
dani/sad: Sira na ang surprise ko. Umulan. Lumubog. || My surprise is ruined. It rained. It sank.
order pancit:1 itlog:2 pay 50 | Isang pancit, dalawang itlog. Pampalubag-loob. || One noodles, two eggs. To cheer me up.
dani: Sige na nga, sasabihin ko na. Naghukay ako noong Linggo ng gabi. Sa likod ng court! || All right, I'll tell you. I was digging on Sunday night. Behind the court!
dani/happy: Buhanginan! Beach volleyball para sa Valentine's! Heto, may litrato. 9:35 ng gabi. || A sand pit! Beach volleyball for Valentine's! Here, I have a photo. 9:35 PM.
+clue l_net
choice
* Tutulungan kitang ayusin bukas. || I'll help you fix it tomorrow. -> tulong
*! May nakita ka bang tao sa may mangga? || Did you see anyone near the mango tree? -> mangga
:tulong
dani/happy: Totoo? May sarili kang pala? Ngayon meron na. || Really? Do you have your own shovel? You do now.
+heart dani 1
end
:mangga
dani: May tumatakbo. Nakatsinelas. May yakap na kahon na parang sanggol. Hindi ko nakilala. || Someone was running. In slippers. Hugging a box like a baby. I couldn't tell who it was.
end
`)
S('l3_jepoy', 'jepoy', `
jepoy: Lods. Load. At saka may ibibigay ako. Libre. Nakokonsensiya ako, e. || Boss. Phone credit. And I've got something for you. Free. I feel guilty.
order load:1 pay 100 | Isang load. Singkuwenta. || One load. Fifty pesos.
jepoy/worried: Kinuhanan ko ang court noong Linggo. 9:40 ng gabi. Tingnan mo kung sino ang nasa hagdan. || I took a photo of the court on Sunday. 9:40 PM. Look who's on the ladder.
-- Si Tala, nagsasabit ng mga ilaw. Sa likod niya, may naghuhukay sa buhangin. || It's Tala, hanging up lights. Behind {her/him}, someone is digging in the sand.
+clue l_ilaw
me: Bakit hindi niya sinabing nandoon siya? || Why didn't {she/he} say {she/he} was there?
jepoy: Tinanong ko. Surprise daw 'yon ni Dani. Nangako raw siyang hindi sasabihin. || I asked. {She/He} said it was Dani's surprise. {She/He}'d promised not to tell.
-- Dalawang lihim ang binabantayan ni Tala. Isa pa lang ang alam mo. || Tala is keeping two secrets. So far you know one.
end
`)
S('l_n3', 'lola', `
-- 11:50 ng gabi. Tumila na ang ulan. || 11:50 PM. The rain has stopped.
+fx knock
-- Nasa bintana ang kahon. Ang kahon ninyo. May lupa pa sa mga sulok. || The box is at the window. Your box. There's still soil in the corners.
-- Nandoon ang trumpo ni Tala. Mga balat ng kendi. Mga batong akala mo noon, diyamante. || Tala's spinning top is there. Candy wrappers. Rocks you used to think were diamonds.
-- “Ito na ang lahat, maliban sa isang papel. Huwag ninyong sisihin si Tala. Wala siyang kasalanan.” || “This is everything, except for one piece of paper. Please don't blame Tala. {She/He} did nothing.”
-- “Magpapakilala ako sa Biyernes, kung matapang na ako. P.S. Bagay sa 'yo ang asul.” || “On Friday I'll tell you who I am, if I'm brave enough. P.S. Blue suits you.”
+clue l_balik
end
`)

// ================= HUWEBES =================
S('l4_bea', 'bea', `
bea/worried: May ibibigay ako. Hindi ito ang iniisip mo. Eksaktong ito ang iniisip mo. || I have something for you. It isn't what you think. It's exactly what you think.
order kape:2 pay 20 | Dalawang kape. Para sa akin ang isa. Para sa akin din ang isa. Kinakabahan ako. || Two coffees. One's for me. The other's for me, too. I'm nervous.
-- Isang papel na kulay krema. Tuwid at bilog ang sulat. Malinis. Walang bahid. || A sheet of cream paper. Round, upright handwriting. Clean. No smears.
-- “Hypothesis: gusto kita. Ebidensiya: tingnan ang kalakip na labing-isang pahina.” || “Hypothesis: I like you. Evidence: see the attached eleven pages.”
bea/sad: Hindi ako ang sumusulat ng mga liham sa bintana mo. Ito ang akin. Pinirmahan ko. || I'm not the one writing the letters at your window. This one's mine. I signed it.
+clue l_tula
choice
* Babasahin ko lahat. Pati footnotes. || I'll read all of it. Even the footnotes. -> basa
* Salamat sa tapang mo, Bea. || Thank you for being brave, Bea. -> tapang
:basa
bea/happy: Nasa footnotes ang pinakamaganda. || The best parts are in the footnotes.
+heart bea 1
end
:tapang
bea: Nag-rehearse ako. Apat na araw. Sa pusa ninyo. || I rehearsed. For four days. With your cat.
+heart bea 1
end
`)
S('l4_mira', 'mira', `
mira: Isang kape. At… may ice candy pa ba kayo? 'Yong tunaw na? || One coffee. And… do you still have ice candy? The melted kind?
-- Walang bumibili ng tunaw na ice candy. Kahit kailan. || Nobody buys melted ice candy. Ever.
order kape:1 pay 20 | Kape na lang. Biro lang 'yon. || Just the coffee. I was joking.
-- May sinulid na nakatali sa susi niya. Dilaw. Kupas. Maliit, parang pulseras ng bata. || There's a thread tied to {her/his} keys. Yellow. Faded. Small, like a child's bracelet.
+clue l_dilaw
choice
* Sasayaw ka ba bukas? || Are you dancing tomorrow? -> sayaw
*! Saan galing 'yang dilaw? || Where's that yellow thing from? -> dilaw
:sayaw
mira/happy: Kung may magyayaya. || If somebody asks me.
mira/sad: At kung nandito pa ako. || And if I'm still here.
+heart mira 1
end
:dilaw
mira/shock: Ito? Sa… kaibigan. Matagal na. || This? From… a friend. A long time ago.
-- Isinara niya ang kamay niya sa mga susi. || {She/He} closed {her/his} hand around the keys.
end
`)
S('l4_dani', 'dani', `
dani/happy: {me}! Isang tanong. Marunong ka bang sumayaw? || {me}! One question. Can you dance?
order softdrink:2 pay 50 | Dalawang softdrink. Sa 'yo ang isa. || Two sodas. One's for you.
me: Hindi. || No.
dani/happy: Ako rin! Perfect. Walang mapapahiya. Dalawa tayong mapapahiya. || Me neither! Perfect. Nobody will be embarrassed. We'll both be embarrassed.
choice
* Unahan tayo sa poste. 'Pag natalo ako, sasayaw ako. || Race you to the lamp post. If I lose, I'll dance. -> takbo
* Pag-iisipan ko. || I'll think about it. -> isip
:takbo
-- Natalo ka nang sampung metro. Bumalik siya para sabayan ka sa huli. || You lost by ten meters. {She/He} came back to run the last part with you.
+heart dani 1
end
:isip
dani/worried: Sige. Hindi ako umiiyak 'pag natatalo. Pawis lang 'yon. || Okay. I don't cry when I lose. That's just sweat.
end
`)
S('l4_tala', 'tala', `
tala/sad: Bukas ang huling araw ng scholarship. Hindi pa rin pumipirma si Kap. || Tomorrow's the last day for the scholarship. Kap still hasn't signed.
order pandesal:2 pay 10 | Dalawang pandesal. Hindi ako gutom. Gusto ko lang tumayo rito. || Two pandesal. I'm not hungry. I just want to stand here.
tala: Nakita ko 'to sa luma kong notebook. Sulat mo. Listahan ng laman ng kahon. || I found this in my old notebook. It's your writing. A list of what's in the box.
-- “1 HOLEN. 1 TROMPO. 1 DROWING. 1 GINTONG PAPEL, MAY TATAK. PINULOT KO SA BAHAY NINA YUMI. ANG KINTAB!!” || “1 MARBEL. 1 TOP. 1 DRAWING. 1 GOLD PAPER WITH A STAMP. FOUND IT AT YUMI'S HOUSE. SO SHINY!!”
+clue l_listahan
choice
* Patutunayan kong hindi ikaw. || I'll prove it wasn't you. -> pangako
*! Ano ba ang gintong papel? || What was the gold paper? -> papel
:pangako
tala/happy: Alam ko. Kaya nga rito ako tumatayo. || I know. That's why I'm standing here.
+heart tala 1
end
:papel
tala/worried: Hindi ko naisip noon. Walong taon tayo. Ngayon ko lang naisip, {me}. Kagabi. Hindi ako nakatulog. || I never thought about it. We were eight. I only thought about it last night, {me}. I couldn't sleep.
end
`)
S('v_tala', 'tala', `
-- Nasa bubong si Tala, gaya ng dati. May puwang sa tabi niya, gaya ng dati. || Tala is on the roof, like always. There's a space beside {her/him}, like always.
tala: Nakilala ko siya agad. Noong Linggo pa lang. Hindi ko sinabi sa 'yo. || I knew who {she/he} was right away. Since Sunday. I didn't tell you.
tala/sad: Sabi ko, para sa kaniya. Pero natakot din ako. Tatlo tayo noon, at siya ang lagi mong hinahanap. || I told myself it was for {her/him}. But I was scared, too. There were three of us, and {she/he}'s the one you always looked for.
me: Ikaw ang hindi ko kailangang hanapin. || You're the one I never had to look for.
+heart tala 1
end
`)
S('v_bea', 'bea', `
-- Bukas pa ang ilaw ni Bea. May pisara siya sa kuwarto. Nasa gitna ang pangalan mo. || Bea's light is still on. There's a whiteboard in {her/his} room. Your name is in the middle.
bea/shock: Para sa imbestigasyon 'yan! || That's for the investigation!
bea: Isipin mo. Bakit Linggo ng gabi? Dahil sesementuhan kinabukasan. Hindi laruan ang hinahanap. Patunay. || Think. Why Sunday night? Because the cement was coming the next day. The digger didn't want toys. It was proof.
+heart bea 1
end
`)
S('v_dani', 'dani', `
-- Nasa court si Dani, mag-isa, nagpapalo ng bola sa pader. || Dani is alone on the court, hitting a ball against the wall.
dani: Alam mo ang ayaw ko sa volleyball? Kapag may lumilipad papunta sa kakampi mo at hindi ka sumigaw. || Know what I hate in volleyball? When it's flying at your teammate and you don't call it.
dani/worried: May paparating kay Tala. Sumigaw ka bukas. || Something's flying at Tala. Call it tomorrow.
+heart dani 1
end
`)
S('v_jepoy', 'jepoy', `
jepoy: Lods, binura ko na ang poll. Ang sama pala sa pakiramdam. || Boss, I deleted the poll. It turns out it felt bad.
-- May ipinakita siyang litrato. Bintana ng tindahan, gabi. May likod ng {babaeng/lalaking} tumatakbo. Nakatsinelas. || He showed you a photo. The store window at night. The back of a {girl/boy} running away. In slippers.
jepoy: Hindi ko ipo-post. Mukha siyang umiiyak. || I'm not going to post it. {She/He} looked like {she/he} was crying.
end
`)
S('v_bebang', 'bebang', `
-- May lumang litrato sa mesa ni Aling Bebang. Mga miyembro ng kooperatiba ng tubig. || There's an old photo on Aling Bebang's table. The members of the water cooperative.
bebang/sad: Si Ruben, ito. Ang bait niyan. Sinundan niya ako ng payong minsan, ang lakas ng ulan. || This one's Ruben. He was so kind. He once ran after me with an umbrella in the pouring rain.
bebang/sad: Hindi ko maalala kung sino ang unang nagsabing magnanakaw siya. Natatakot akong maalala. || I can't remember who first called him a thief. I'm afraid to remember.
+heart bebang 1
end
`)
S('v_mira', 'mira', `
-- May ilaw sa bahay sa tapat. Nakaupo si Mira sa hagdan. Hindi pa nabubuksan ang mga kahon sa likod niya. || There's a light on in the house across the street. Mira is sitting on the steps. The boxes behind {her/him} are still sealed.
if core:3 -> alam
mira/happy: {me}? Gabi na. || {me}? It's late.
-- May sasabihin sana siya. Umubo ang tatay niya sa loob. Hindi na niya sinabi. || {She/He} was about to say something. {Her/His} father coughed inside. {She/He} didn't say it.
mira/sad: Kita na lang tayo bukas. Sana. || See you tomorrow. I hope.
end
:alam
me: Magandang gabi, Yumi. || Good evening, Yumi.
-- Walang gumalaw. Pati yata ang mga kuliglig, nakinig. || Nothing moved. Even the crickets seemed to listen.
mira/sad: …Kailan mo pa alam? || …How long have you known?
choice
* Nilaktawan mo ang sirang baitang. || You stepped over the broken step. | ins:l_dati -> baitang
* Kaliwete ka, gaya ng sumulat. || You're left-handed, like the writer. | ins:l_kamay -> kamay
* Nasa susi mo ang dilaw. || The yellow one's on your keys. | ins:l_tatlo -> dilaw
* R. Salcedo ang nasa kahon n'yo. || Your box says R. Salcedo. | ins:l_pangalan -> pangalan
* Isa lang ang hindi mo isinauli. || There's one thing you didn't return. | ins:l_resibo -> papel
:baitang
mira/sad: Ikaw ang nagturo sa akin n'on. “Laktawan mo, Yumi, nangangagat 'yan.” || You taught me that. “Skip that one, Yumi, it bites.”
goto kuwento
:kamay
mira/sad: Lagi mong sinasabi noon na baligtad akong magsulat. || You used to tell me I write backwards.
goto kuwento
:dilaw
mira/sad: Hindi na kasya. Hindi ko maitapon. || It doesn't fit anymore. I couldn't throw it away.
goto kuwento
:pangalan
mira/sad: Apelyido ni Mama ang gamit namin ngayon. Mas magaan daw dalhin. || We use Mama's last name now. Papa says it's lighter to carry.
goto kuwento
:papel
mira/sad: Ibabalik ko rin dapat 'yon. Kapag nabasa na nila. || I was going to return that too. Once they'd read it.
:kuwento
-- Naglabas siya ng papel. Ginto ang gilid. May tatak. RESIBO. BOMBA NG TUBIG. ₱20,000. BAYAD NA. R. SALCEDO. || {She/He} took out a piece of paper. Gold edges. A stamp. RECEIPT. WATER PUMP. ₱20,000. PAID. R. SALCEDO.
mira/sad: Binayaran ni Papa ang bomba. Nagsara ang kompanya. At nawala ang resibo. Labindalawang taon niya itong hinanap. || Papa did pay for the pump. The company shut down. And the receipt vanished. He looked for it for twelve years.
me: “Gintong papel. Ang kintab.” …Ako ang nagbaon nito. || “Gold paper. So shiny.” …I'm the one who buried it.
mira/sad: Walong taon tayo, {me}. Kahit ako, akala ko, kayamanan. || We were eight, {me}. I thought it was treasure, too.
mira: Noong Linggo ko lang naalala, pagkakita ko sa mangga. Tapos nabasa ko ang tungkol sa semento. || I only remembered on Sunday, when I saw the mango tree. Then I read about the cement.
me: Kaya ka ba mabait sa akin? Para sa papel? || Is that why you were nice to me? For the paper?
mira/sad: Noong unang gabi, nasa akin na ang papel. Bakit sa tingin mo tatlong beses pa akong sumulat? || I had the paper on the very first night. Why do you think I wrote to you three times?
+set nagtapat
choice
* Sabay tayo bukas. Ikaw ang magsasalita. Nasa tabi mo ako. || We'll go together tomorrow. You do the talking. I'll be beside you. -> sama
* Mawawalan si Tala. Sasabihin ko na bukas. || Tala's going to lose everything. I'm telling them tomorrow. -> sabi
* Walang makakaalam kung sino ka. Pangako. || No one will find out who you are. I promise. -> lihim
:sama
mira/worried: Paano kung hindi sila maniwala? || What if they don't believe us?
me: Noon, sabi-sabi lang ang hawak nila. Ngayon, may resibo tayo. || Back then, all they had was hearsay. Now we have a receipt.
-- Tumingin siya sa bintana sa itaas. May aninong nakikinig. || {She/He} looked at the window upstairs. A shadow was listening.
+set plano_sama
end
:sabi
mira/sad: Tama ka. Para kay Tala. Pero… hindi pa alam ni Papa. || You're right. For Tala. But… Papa doesn't know yet.
-- Pumasok siya. Narinig mong may hinihilang kahon papunta sa pinto. || {She/He} went inside. You heard a box being dragged to the door.
+set plano_sabi
end
:lihim
mira/sad: At ang resibo? || And the receipt?
me: Sa 'yo 'yan. Ikaw ang magsasabi kung kailan. || It's yours. You decide when.
-- Itinupi niya ito. Napakaliit. Ganoon pala kaliit ang labindalawang taon. || {She/He} folded it. So small. That's how small twelve years can be.
+set plano_lihim
end
`)

// ================= BIYERNES =================
S('l5_buknoy', 'buknoy', `
buknoy/happy: Sino po ang crush n'yo? May pustahan po kami. Kendi. || Who's your crush? We've got a bet going. For candy.
order kendi:5 pay 10 | Limang kendi po. Pantaya. || Five candies, please. For the bet.
me: Sino ang nilagay mo? || Who did you bet on?
buknoy: Secret po. Pero inaayos n'yo po ang buhok n'yo 'pag may dumarating sa kanila. || It's a secret. But you fix your hair whenever one of them comes.
-- Ibinaba mo ang kamay mo mula sa buhok mo. || You took your hand out of your hair.
end
`)
S('l5_lola', 'lola', `
lola/happy: Halika, apo. May ibibigay ako. || Come here, apo. I have something for you.
-- Isang kuwintas na sampaguita. Bagong tuhog. Amoy umaga. || A sampaguita garland. Freshly strung. It smells like morning.
lola: Isa lang 'yan. Ganiyan ang ibinigay sa akin ng Lolo mo, noong wala pa siyang pera at wala pa siyang ngipin sa harap. || There's only one. Your Lolo gave me one just like it, back when he had no money and no front teeth.
lola: Huwag mong ibigay sa {pinakamaganda/pinakaguwapo}. Ibigay mo sa taong gusto mong kausap kapag masama ang balita. || Don't give it to the {prettiest/most handsome} one. Give it to the one you want to talk to when the news is bad.
-- Kanino mo ibibigay ang sampaguita mamaya? || Who will you give the garland to tonight?
choice
* Kay Tala, na laging nandiyan. || To Tala, who was always there. -> tala
* Kay Bea, na may footnotes. || To Bea, who has footnotes. -> bea
* Kay Dani, na hindi nang-iiwan ng kahit sino. || To Dani, who never leaves anyone behind. -> dani
* Kay Mira, na bago. O hindi. || To Mira, who is new here. Or isn't. -> mira
* Kay Lola. || To Lola. -> ikaw
:tala
+set puso_tala
goto dulo
:bea
+set puso_bea
goto dulo
:dani
+set puso_dani
goto dulo
:mira
+set puso_mira
goto dulo
:ikaw
+set puso_lola
lola/shock: Ako? Hay, naku. Sige. Pero ako ang mangunguna sa sayaw. || Me? Oh, goodness. All right. But I'm leading.
end
:dulo
lola/happy: Hindi ako magtatanong. Kita naman sa tenga mo. Pula. || I won't ask. Your ears already told me. They're red.
end
`)

// ---------- who gets the garland ----------
type Girl = 'tala' | 'bea' | 'dani' | 'mira'
const chosen = (s: State) => (['tala', 'bea', 'dani', 'mira'] as Girl[]).find(g => has(s.flags, 'puso_' + g))
const NAME = { tala: 'Tala', bea: 'Bea', dani: 'Dani', mira: 'Mira' }
const YES: Record<Girl, string> = {
  tala: `tala/happy: Ang tagal mo. Labindalawang taon na akong nagwa-warm-up. || You took your time. I’ve been warming up for twelve years.
-- Pareho kayong hindi marunong sumayaw. Sabay kayong nagkamali, sa parehong hakbang, gaya ng dati. || Neither of you can dance. You made the same mistakes at the same time, like you always have.`,
  bea: `bea/shock: Apat na porsiyento lang ang tsansang pipiliin mo ako. Kinuwenta ko. || There was only a four percent chance you’d pick me. I calculated it.
bea/happy: Mali ang data ko. Unang beses ’to. Ang saya palang magkamali. || My data was wrong. That’s never happened before. Being wrong is wonderful.`,
  dani: `dani/shock: Ako? Sigurado ka? Hindi ’to dare? || Me? Are you sure? This isn’t a dare?
dani/happy: SALO! || CATCH!
-- Ibinato niya ang sarili niya. Nasalo mo. Sa wakas, may nasalo ka. || {She/He} threw {herself/himself} at you. You caught {her/him}. At last, you caught something.`,
  mira: `mira/happy: Bago ako rito. Turuan mo akong sumayaw. || I’m new here. Teach me how to dance.`,
}
/** The dance, for the endings where there is one. */
const dance = (s: State) => {
  const g = chosen(s)
  if (!g) return `lola/happy: Halika, apo. Kampeon ako sa cha-cha noong araw. || Come on, apo. I was a cha-cha champion in my day.
-- Isinabit mo kay Lola ang sampaguita. Dalawang kanta siyang hindi umupo. || You put the garland on Lola. She didn’t sit down for two whole songs.`
  return heart(s, g) >= 3 ? `-- Tumugtog ang banda. Inabot mo kay ${NAME[g]} ang sampaguita. || The band played. You held out the garland to ${NAME[g]}.
${YES[g]}${g !== 'mira' ? '' : has(s.flags, 'plano_lihim') ? `
-- Sa pulso mo, may asul. Ang dilaw, nakatago pa rin sa kamao niya. || There’s blue on your wrist. The yellow one is still hidden in {her/his} closed hand.` : `
-- Sa pulso mo, may asul. Sa pulso niya, may dilaw na bagong tali. Hindi na siya tumingin sa daan palabas. || There’s blue on your wrist. On {hers/his}, yellow, newly tied. {She/He} had stopped looking at the road out.`}` : `-- Inabot mo kay ${NAME[g]} ang sampaguita. Ngumiti siya. “Dahan-dahan lang tayo,” sabi niya. Sumayaw pa rin kayo. || You held out the garland to ${NAME[g]}. {She/He} smiled. “Let’s take it slow,” {she/he} said. You danced anyway.`
}
const wilt = '-- Nalanta ang sampaguita sa bulsa mo. Walang sumayaw. || The garland wilted in your pocket. Nobody danced.'

export const CASE4 = makeCase({
  no: 4, title: 'Ang Ikatlong Pulseras || The Third Bracelet', pitch: 'May bagong kapitbahay, may hukay sa ilalim ng mangga, at may sumusulat sa ’yo. Apat silang may lihim. || A new neighbor. A hole under the mango tree. Letters with no name. All four of them have a secret.', culprit: 'mira',
  month: 'PEBRERO || FEBRUARY', date: 8, lastDay: 'Sayawan na! || Dance night!', scenes,
  days: [
    { name: 'Lunes || Monday', title: 'Ang Hukay sa Ilalim ng Mangga || The Hole Under the Mango Tree', weather: 'araw', queue: ['l1_lola', 'l1_mira', 'x', 'l1_tala', 'l1_bebang', 'x', 'l1_kap'], night: 'l_n1' },
    { name: 'Martes || Tuesday', title: 'Kaliwang Kamay || The Left Hand', weather: 'araw', queue: ['l2_dani', 'x', 'l2_bea', 'l2_mira', 'x', 'l2_tonyo'], night: 'l_n2' },
    { name: 'Miyerkules || Wednesday', title: 'Pula, Asul, Dilaw || Red, Blue, Yellow', weather: 'ulan', queue: ['l3_tala', 'x', 'l3_sir', 'l3_dani', 'x', 'l3_jepoy'], night: 'l_n3' },
    { name: 'Huwebes || Thursday', title: 'Ang Gintong Papel || The Gold Paper', weather: 'araw', queue: ['l4_bea', 'x', 'l4_mira', 'l4_dani', 'x', 'l4_tala'], night: 'visit' },
    { name: 'Biyernes || Friday', title: 'Isang Sampaguita || One Garland', weather: 'araw', queue: ['l5_buknoy', 'x', 'l5_lola'], night: '' },
  ],
  clues: {
    l_hukay: { title: 'Ang hukay || The hole', text: 'Linggo, mga 9:40 ng gabi. Isang hukay lang, sa tamang lugar mismo. || Sunday, around 9:40 PM. Only one hole, in exactly the right place.', kind: 'nakita', icon: 'hole', from: 'Lola Caring' },
    l_bago: { title: '“Unang beses ko rito” || “My first time here”', text: 'Sabi ni Mira, wala siyang kakilala sa kalye natin. || Mira says {she/he} doesn’t know anyone on our street.', kind: 'sabi', icon: 'mouth', from: 'Mira' },
    l_tala_raw: { title: '“Si Tala raw” || “They say it was Tala”', text: 'Siya lang daw ang nakakaalam sa kahon, at nagseselos daw siya. Walang nakakita. || They say only {she/he} knew about the box, and that {she/he}’s jealous. Nobody saw anything.', kind: 'sabi', icon: 'mouth', from: 'Aling Bebang' },
    l_liham: { title: 'Liham na walang pangalan || A letter with no name', text: 'Kasama ang asul mong holen. “Isasauli ko ang lahat. Isa lang ang kailangan ko.” || It came with your blue marble. “I’ll return everything. There’s only one thing I need.”', kind: 'gamit', icon: 'letter', from: 'Isiningit sa bintana || Left at the window' },
    l_dani: { title: 'Kaliweteng spiker || A left-handed spiker', text: 'Kaliwa ang pampalo ni Dani. Hindi raw nila nakikitang paparating. || Dani hits with {her/his} left hand. {She/He} says nobody sees it coming.', kind: 'nakita', icon: 'ball', from: 'Dani' },
    l_putik: { title: 'Putik at pala || Mud and a shovel', text: 'Maputik ang sapatos ni Dani, at may pala sa motor niya. Ayaw niyang sabihin kung bakit. || Dani’s shoes are muddy, and there’s a shovel on {her/his} motorbike. {She/He} won’t say why.', kind: 'nakita', icon: 'shovel', from: 'Ikaw mismo || You' },
    l_mantsa: { title: 'Bahid ng tinta || Smeared ink', text: 'Pakanan ang bahid. Sabi ni Bea, kaliwete ang sumulat ng liham. || It’s smeared to the right. Bea says the letter was written by a left-handed person.', kind: 'gamit', icon: 'pen', from: 'Bea' },
    l_papel: { title: 'Parehong papel || The same paper', text: 'May pad si Bea na kapareho ng papel ng liham: krema, may bulaklak sa sulok. || Bea has a pad of the same paper as the letter: cream, with a flower in the corner.', kind: 'nakita', icon: 'paper', from: 'Ikaw mismo || You' },
    l_baitang: { title: 'Ang sirang baitang || The broken step', text: 'Lahat ng bago, natatapilok sa ikatlong baitang. Si Mira, hindi, kahit sa unang punta niya. || Everyone new trips on the third step. Mira didn’t, not even on {her/his} first visit.', kind: 'nakita', icon: 'steps', from: 'Ikaw mismo || You' },
    l_kaliwa: { title: 'Pirma ni Mira || Mira’s signature', text: 'Kaliwa ang ginamit niya. May naiwang tinta sa palad niya. || {She/He} signed with {her/his} left hand. It left ink on {her/his} palm.', kind: 'nakita', icon: 'hand', from: 'Listahan ng sayaw || The dance sign-up sheet' },
    l_kahon: { title: 'Kahon ni “R. Salcedo” || “R. Salcedo’s” box', text: 'Alonzo ang bagong pamilya. Pero may ginuhitang ibang pangalan sa isang kahon nila. || The new family’s name is Alonzo. But one of their boxes had another name, crossed out.', kind: 'nakita', icon: 'box', from: 'Mang Tonyo' },
    l_guhit: { title: 'Tatlong bata || Three children', text: 'Lumang drowing: tatlong bata sa ilalim ng mangga. Pulseras na pula, asul, at dilaw. || An old drawing: three children under the mango tree. Red, blue and yellow bracelets.', kind: 'gamit', icon: 'drawing', from: 'Isiningit sa bintana || Left at the window' },
    l_ruben: { title: 'Si Ruben Salcedo || Ruben Salcedo', text: 'Itinakbo raw niya ang ₱20,000 para sa bomba ng tubig. Umalis sila 12 taon na ang nakalipas, may anak na 8 taon. || They say he ran off with ₱20,000 for the water pump. His family left 12 years ago, with a child of 8.', kind: 'sabi', icon: 'cash', from: 'Sir Nestor' },
    l_net: { title: 'Buhanginan ni Dani || Dani’s sand pit', text: 'Litrato, Linggo, 9:35 ng gabi: naghuhukay si Dani sa likod ng court. Surprise para sa Valentine’s. || A photo, Sunday, 9:35 PM: Dani digging behind the court. A Valentine’s surprise.', kind: 'gamit', icon: 'ball', from: 'Dani' },
    l_ilaw: { title: 'Si Tala sa hagdan || Tala on the ladder', text: 'Litrato, Linggo, 9:40 ng gabi: nagsasabit si Tala ng mga ilaw sa court. || A photo, Sunday, 9:40 PM: Tala is hanging lights at the court.', kind: 'gamit', icon: 'photo', from: 'Jepoy' },
    l_balik: { title: 'Kulang ng isa || One thing missing', text: 'Isinauli ang kahon. “Ito na ang lahat, maliban sa isang papel.” || The box came back. “This is everything, except for one piece of paper.”', kind: 'gamit', icon: 'box', from: 'Isiningit sa bintana || Left at the window' },
    l_tula: { title: 'Liham ni Bea || Bea’s own letter', text: 'Labing-isang pahina. May pirma. Tuwid ang sulat at walang bahid. || Eleven pages. Signed. {Her/His} handwriting is upright, with no smears.', kind: 'gamit', icon: 'letter', from: 'Bea' },
    l_dilaw: { title: 'Dilaw na sinulid || A yellow thread', text: 'Nakatali sa mga susi ni Mira. Kupas at maliit, parang pulseras ng bata. || It’s tied to Mira’s keys. Faded and small, like a child’s bracelet.', kind: 'nakita', icon: 'bracelet', from: 'Ikaw mismo || You' },
    l_listahan: { title: 'Listahan mo noong walo ka || Your list, age eight', text: '“1 gintong papel, may tatak. Pinulot ko sa bahay nina Yumi.” || “1 gold paper with a stamp. Found it at Yumi’s house.”', kind: 'gamit', icon: 'list', from: 'Tala' },
  },
  insights: {
    l_wala: { a: 'l_tala_raw', b: 'l_ilaw', title: 'Nasa court si Tala || Tala was at the court', text: 'Nasa hagdan siya habang may humuhukay sa mangga. Hindi siya nagsalita dahil may ipinangako siya. || {She/He} was up a ladder while someone was digging by the mango tree. {She/He} kept quiet because {she/he}’d made a promise.', core: false },
    l_buhangin: { a: 'l_putik', b: 'l_net', title: 'Ibang hukay || A different hole', text: 'Naghukay nga si Dani noong Linggo. Sa likod ng court, hindi sa mangga. || Dani really was digging on Sunday. Behind the court, not by the mango tree.', core: false },
    l_ibang: { a: 'l_papel', b: 'l_tula', title: 'Iba ang sulat || Different handwriting', text: 'Pareho ang papel, pero hindi ang kamay. Isa lang ang liham ni Bea, at pinirmahan niya. || The paper is the same, but the hand isn’t. Bea wrote only one letter, and {she/he} signed it.', core: false },
    l_dati: { a: 'l_bago', b: 'l_baitang', title: 'Hindi ito ang unang beses || Not {her/his} first time', text: 'Hindi mo malalaktawan ang baitang na hindi mo alam na sira. Nakapunta na rito si Mira. || You can’t step over a broken step you don’t know about. Mira has been here before.', core: true },
    l_kamay: { a: 'l_mantsa', b: 'l_kaliwa', title: 'Dalawang kaliwete || Two left hands', text: 'Kaliwete ang sumulat. Dalawa lang ang kilala mong kaliwete rito: si Dani at si Mira. || The writer is left-handed. You know only two people here who are: Dani and Mira.', core: true },
    l_tatlo: { a: 'l_guhit', b: 'l_dilaw', title: 'Ang ikatlong pulseras || The third bracelet', text: 'Kay Tala ang pula. Sa ’yo ang asul. Ang dilaw, nasa mga susi ni Mira. || Red is Tala’s. Blue is yours. The yellow one is on Mira’s keys.', core: true },
    l_pangalan: { a: 'l_kahon', b: 'l_ruben', title: 'Bumalik ang mga Salcedo || The Salcedos came back', text: 'Hindi bago ang bagong pamilya. Umalis sila rito dahil sa isang sabi-sabi. || The new family isn’t new. They left this street because of something people said.', core: true },
    l_resibo: { a: 'l_balik', b: 'l_listahan', title: 'Ang gintong papel || The gold paper', text: 'Papel na may tatak ang hinukay, galing sa bahay nina Yumi. Resibo kaya? At ikaw ang nagbaon nito. || What they dug for was a stamped paper from Yumi’s house. A receipt? And you’re the one who buried it.', core: true },
  },
  pairs: [['l_hukay', 'l_ilaw', 'l_wala'], ['l_net', 'l_ilaw', 'l_wala'], ['l_hukay', 'l_net', 'l_buhangin'], ['l_putik', 'l_ilaw', 'l_buhangin'], ['l_liham', 'l_tula', 'l_ibang'], ['l_mantsa', 'l_tula', 'l_ibang'], ['l_mantsa', 'l_dani', 'l_kamay'], ['l_liham', 'l_kaliwa', 'l_kamay'], ['l_dani', 'l_kaliwa', 'l_kamay'], ['l_bago', 'l_dilaw', 'l_dati'], ['l_dilaw', 'l_baitang', 'l_dati'], ['l_dilaw', 'l_ruben', 'l_pangalan'], ['l_dilaw', 'l_kahon', 'l_pangalan'], ['l_bago', 'l_ruben', 'l_pangalan'], ['l_liham', 'l_listahan', 'l_resibo'], ['l_ruben', 'l_listahan', 'l_resibo']],
  suspects: ['tala', 'bea', 'dani', 'mira', 'jepoy', 'bebang'], flags: ['lola_home'],
  bios: { lola: { bio: 'Maraming alam tungkol sa pag-ibig. Hindi nagbibigay ng sagot. || Knows a lot about love. Won’t give you the answers.' }, sir: { job: 'Retiradong guro || Retired teacher' } },
  rumors: { mira: 'Trak daw sa hapon, pala sa gabi. Ano kaya ang ibinabaon ng bagong pamilya? || A truck by day, a shovel by night. What do you think that new family is burying?' },
  chat: ['Magkano ang rosas ngayon? Mas mura yatang makipaghiwalay. || How much are roses now? Breaking up might be cheaper.', 'Single ako. Sinasabi ko lang, kasama sa bayad. || I’m single. I’m just saying, it’s free with my order.', 'Biyernes, a-trese, bisperas pa ng Valentine’s. Hindi na ako lalabas ng bahay. || Friday the thirteenth, and the day before Valentine’s. I’m not leaving the house.'],
  deskTip: 'Pumili ng dalawang bakas na magkaugnay. Simulan sa sinabi ng isang tao, saka sa ginawa niya. || Pick two clues that belong together. Start with something a person said, then with something they did.',
  visitLead: 'Sayawan na bukas. Kanino ka kakatok? || The dance is tomorrow. Whose door will you knock on?', hour: ['Alas-sais ng gabi || Six in the evening', 'Simula na ng sayawan || The dance begins'],
  accuse: { q: 'Sino ang humukay ng kahon? || Who dug up the box?', lead: 'Hawak ni Kapitan ang bolpen. Hindi na ito mababawi. || Kapitan is holding the pen. You can’t take this back.', none: 'Hindi ko po alam || I don’t know', secret: 'Hindi si Tala. Iyon lang. || It wasn’t Tala. That’s all.' },
  proof: {
    when: { q: 'Bakit hinukay ang kahon? || Why was the box dug up?', opts: ['Dahil sa selos || Out of jealousy', 'Para sa isang resibo || To get a receipt', 'Bilang biro || As a joke'], right: 1 },
    how: { q: 'Paano mo nalamang siya ang humukay? Isang patunay. || How do you know {she/he} dug it up? Show one piece of proof.', right: ['l_baitang', 'l_kaliwa', 'l_mantsa', 'l_dilaw', 'l_guhit', 'l_kahon'] },
    why: { q: 'Bakit niya itinago kung sino siya? || Why did {she/he} hide who {she/he} was?', right: ['l_ruben', 'l_kahon', 'l_listahan', 'l_balik'] },
  },
  endings: {
    nang_buo: { title: 'Tatlong Pulseras || Three Bracelets', line: 'Labindalawang taong nakabaon ang totoo. Buo pa nang hukayin. || The truth was buried for twelve years. It was still in one piece.', tone: 'good' },
    totoo: { title: 'Trak sa Umaga || A Truck in the Morning', line: 'Totoo ang lahat ng sinabi mo. Hindi mo lang siya hinintay. || Everything you said was true. You just didn’t wait for {her/him}.', tone: 'mid' },
    sagot: { title: 'Ibang Apelyido || Another Last Name', line: 'Nandito pa siya. Pero hindi pa siya nakakauwi. || {She/He}’s still here. But {she/he} isn’t home yet.', tone: 'mid' },
    mali: { title: 'Maling Pangalan || The Wrong Name', line: 'May binansagan na naman ang kalye. Ikaw ang nagsimula. || The street has a new name to whisper. This time, you started it.', tone: 'sad' },
    sabi: { title: 'Bakanteng Linya || The Empty Line', line: 'Walang pirma, walang pangalan, walang sayaw. || No signature, no name, no dance.', tone: 'sad' },
  },
  gather: s => L(`
-- Alas-sais ng gabi. Puno ng ilaw ang court. Si Tala ang nagsabit ng lahat. Walang gustong tumabi sa kaniya. || Six in the evening. The court is full of lights. Tala hung every one of them. Nobody wants to stand beside {her/him}.
kap/worried: Testing. Bago ang sayawan. Nandito ang papel ni Tala. Nandito ang bolpen ko. || Testing. Before we dance. Here are Tala’s papers. Here’s my pen.
bebang/worried: Pirmahan mo na, Kap. O huwag. Basta may mangyari. || Just sign it, Kap. Or don’t. As long as something happens.
tala/sad: Hindi po ako ang humukay. Iyon lang po ang masasabi ko. || I didn’t dig it up. That’s all I can tell you.
${has(s.flags, 'plano_lihim') ? '-- Sa gilid, nakatayo si Mira. Tumingin siya sa ’yo at bahagyang tumango. || Off to the side stands Mira. {She/He} looked at you and gave the smallest nod.' : '-- Sa pinakalikod, malapit sa labasan, may nakatayong lalaking nakasombrero. Hindi siya kilala ng iba. || At the very back, near the exit, stands a man in a hat. Nobody seems to know him.'}
kap/worried: Nakita ko na ang litrato. Kulang pa. Kailangan ko ng pangalan, o sabihin ng may-ari na ayos na ito. || I’ve seen the photo. It’s not enough. I need a name, or the owner’s word that this is settled.
kap/sad: {me}. Ikaw ang may-ari ng kahon. May sasabihin ka ba? || {me}. It was your box. Do you have something to say?
`),
  confess: L(`
mira/worried: Ako po. Ako ang magsasalita. || Me. I’ll do the talking.
-- Nanginginig ang mga kamay niya. Tumayo ka sa kanan niya. Sa kaliwa niya, may ibang tumayo. Si Tala. || {Her/His} hands were shaking. You stood on {her/his} right. On {her/his} left, someone else came to stand. It was Tala.
mira: Ako po ang humukay ng kahon. Hindi po Alonzo ang pangalan ko. Ako si Yumi Salcedo. Anak ni Ruben. || I dug up the box. My name isn’t Alonzo. I’m Yumi Salcedo. Ruben’s {daughter/son}.
-- Walang huminga. May mga taong biglang tumingin sa sapatos nila. || Nobody breathed. Some people suddenly looked down at their shoes.
mira/sad: Ito po ang resibo. Binayaran ni Papa ang bomba. Hindi po siya nagnakaw. Kahit kailan. || This is the receipt. Papa paid for the pump. He didn’t steal anything. Not ever.
`),
  after: s => L(`
-- Binasa ito ni Sir Nestor. Dalawang beses. Tinanggal niya ang salamin niya. || Sir Nestor read it. Twice. He took off his glasses.
sir/sad: Totoo ito. Bayad na. Labindalawang taon tayong nagkamali. || It is genuine. It was paid. We have been wrong for twelve years.
-- Tinanggal ng lalaki sa likod ang sombrero niya. Si Mang Ruben. Maputi na ang buhok niya. || The man at the back took off his hat. It was Mang Ruben. His hair had turned white.
kap/sad: Pumirma ako noon sa papel na nagsasabing magnanakaw ka. Hindi muna ako nagtanong. Patawad, Ruben. || I signed the paper that called you a thief. I never asked you first. I’m sorry, Ruben.
bebang/sad: Pinayungan mo ako noon. At hinayaan kitang mabasa. || You once held an umbrella over me. And I let you stand in the rain.
-- Isa-isa silang lumapit sa kaniya. Walang nagsalita nang malakas. Unang beses iyon sa kalye natin. || One by one they went up to him. Nobody spoke loudly. That was a first for our street.
kap/happy: At ito! Pirmado na! Tala, sa ’yo ang scholarship! || And this! Signed! Tala, the scholarship is yours!
tala/happy: Yumi. Ang sama mong magtago. Kaliwete ka pa rin. || Yumi. You’re terrible at hiding. You’re still left-handed.
-- Tatlong pulso, magkakatabi. Pula. Asul. Dilaw. || Three wrists, side by side. Red. Blue. Yellow.
${dance(s)}
buknoy/happy: Panalo po ako sa pustahan! Sabi ko po, LAHAT sila! || I won the bet! I said ALL of them!
`),
  exposed: s => L(`
me: Si Mira po. Siya si Yumi Salcedo. || It was Mira. {She/He}’s Yumi Salcedo.
-- Inilahad mo ang lahat. Ang baitang. Ang pulseras. Ang kahon. Ang gintong papel. || You laid it all out. The step. The bracelet. The box. The gold paper.
bebang/shock: SALCEDO?! Anak ni Ruben?! || SALCEDO?! Ruben’s {daughter/son}?!
${has(s.flags, 'plano_lihim') ? '-- Sa labas ng court, may lalaking nakasombrero. Narinig niya ulit ang pangalan niya, sa dating tono. Umalis siya. || Outside the court, a man in a hat heard his name again, in the same old tone. He walked away.' : '-- Narinig ulit ng lalaki sa likod ang pangalan niya, sa parehong tono ng dati. Lumabas siya. || The man at the back heard his name again, in the same tone as before. He walked out.'}
mira/sad: Ito po ang resibo. Binayaran niya. Basahin n’yo. Pakiusap. || Here’s the receipt. He paid it. Read it. Please.
sir/sad: Totoo ito. Mali tayong lahat. || It is genuine. We were all wrong.
kap/sad: Pipirmahan ko na ang kay Tala. At… pupuntahan ko si Ruben. Bukas na bukas. || I’ll sign Tala’s papers. And… I’ll go and see Ruben. First thing tomorrow.
-- Kinabukasan, may trak sa tapat. Apatnapung kahon. Hindi pa nga nabubuksan. || The next morning, there was a truck across the street. Forty boxes. They’d never even been opened.
${chosen(s) === 'mira' ? '-- Hindi mo naibigay ang sampaguita. May naiwang dilaw na sinulid sa bintana, at isang sobre. || You never gave {her/him} the garland. At the window there was a yellow thread, and an envelope.' : `${wilt}
-- May naiwang sobre sa bintana. || There was an envelope at the window.`}
${has(s.flags, 'plano_lihim') ? '-- “Nangako ka.” || “You promised.”' : has(s.flags, 'nagtapat') ? '-- “Tama ka. Sana ako ang nagsabi.” || “You were right. I wish I’d been the one to say it.”' : '-- “Tama ka. Sana tinanong mo muna ako.” || “You were right. I wish you’d asked me first.”'}
tala/sad: Nailigtas mo ako. Salamat. Bakit parang may nawala pa rin tayo? || You saved me. Thank you. So why does it feel like we lost {her/him} again?
`),
  covered: s => L(`
me: Naisauli na po ang laman ng kahon. At may litrato po rito. Nasa court si Tala noong gabing iyon. || Everything in the box has been returned. And here’s a photo. Tala was at the court that night.
kap/worried: Kung gayon, sino? || Then who was it?
me: Kahon ko po iyon. Hindi po ako nagrereklamo. || It was my box. I’m not complaining.
-- Matagal na tumingin si Kapitan sa ’yo. Tapos pumirma siya. || Kapitan looked at you for a long time. Then he signed.
tala/happy: …Salamat. Sa akin. At sa kaniya. || …Thank you. For me. And for {her/him}.
bebang/sly: Kawawa naman ang puno. Parang noong araw lang, noong si Ruben… ay, wala. || That poor tree. It’s like the old days, when Ruben… oh, never mind.
-- Sa labas ng court, may lalaking nakasombrero. Narinig niya iyon. Hindi siya pumasok. || Outside the court stood a man in a hat. He heard that. He didn’t come in.
${dance(s)}
mira/sad: Salamat, {me}. Balang araw, sasabihin ko rin. Balang araw. || Thank you, {me}. Someday I’ll tell them. Someday.
`),
  wrong: (who, s) => L(`
${({ tala: `tala/sad: Labindalawang taon tayong magkaibigan. Higit pa. || We’ve been friends for more than twelve years.
-- Ibinaba ni Kapitan ang bolpen. Hinubad ni Tala ang pulang pulseras. Inilapag niya ito sa harap mo. || Kapitan put down the pen. Tala took off the red bracelet. {She/He} laid it in front of you.`,
    bea: `bea/sad: Ebidensiya mo ang papel ko. Hindi mo binasa ang laman. || You used my paper as evidence. You didn’t read what was on it.
-- Kinuha niya ang labing-isang pahina at umuwi. Hindi na siya tumabi sa ’yo sa klase. || {She/He} took back {her/his} eleven pages and went home. {She/He} never sat beside you in class again.`,
    dani: `dani/sad: Hindi ako umiiyak. Pawis lang ’to. || I’m not crying. It’s just sweat.
-- Walang naglaro sa buhanginan. Tinubuan na ito ng damo. || Nobody ever played in the sand pit. Grass is growing there now.`,
    jepoy: `jepoy/sad: Lods, ako ang nagbigay sa ’yo ng litrato. || Boss, I’m the one who gave you the photo.
-- Isinuot niya ang hood niya. Hindi na niya ito ibinaba. || He pulled up his hood. He never took it down again.`,
    bebang: `bebang/shock: Ako?! Hirap nga akong yumuko, maghukay pa?! || Me?! I can barely bend over, and you think I was digging?!
-- Tumawa ang lahat. Siya, hindi. || Everyone laughed. She didn’t.` } as Record<string, string>)[who] ?? ''}
${who === 'tala' ? '' : '-- Hindi pa rin pumirma si Kapitan. Lumipas ang alas-dose. Kasama nitong lumipas ang scholarship ni Tala. || Kapitan still didn’t sign. Midnight passed. Tala’s scholarship passed with it.'}
${chosen(s) === who ? '-- Nasa bulsa mo pa ang sampaguita. Para sana sa kaniya. || The garland was still in your pocket. It was meant for {her/him}.' : wilt}
-- Pagkaraan ng isang linggo, wala nang tao sa bahay sa tapat. May dilaw na sinulid sa bintana. || A week later, the house across the street was empty. There was a yellow thread at the window.
${has(s.flags, 'nagtapat') ? '-- “Alam mong ako. Bakit iba ang itinuro mo?” || “You knew it was me. Why did you point at someone else?”' : '-- “Mali ang itinuro mo. Ako ’yon. Ganiyan din ang ginawa nila kay Papa.” || “You blamed the wrong person. It was me. That’s just what they did to Papa.”'}
`),
  weak: (right, s) => L(`
${right ? `me: Si Mira po. || It was Mira.
kap/worried: ’Yong bagong lipat? May patunay ka ba? || The new {girl/boy}? Do you have proof?
-- Nagsimula kang magpaliwanag. Puro “parang” at “siguro” ang lumabas. || You started to explain. It all came out as “maybe” and “sort of.”
mira/sad: … || …` : `me: Hindi ko po alam. || I don’t know.
-- May gumalaw sa gilid. Parang may gustong magsalita si Mira. Hindi siya nagsalita. || Something moved at the side. Mira looked as if {she/he} wanted to speak. {She/He} didn’t.`}
kap/sad: Kung gayon, hindi ako makakapirma. Pasensiya na, Tala. || Then I can’t sign. I’m sorry, Tala.
-- Naiwang blangko ang linya. Pinatay ni Tala ang mga ilaw, isa-isa. Siya rin ang nagsabit ng mga iyon. || The line stayed blank. Tala turned off the lights, one by one. {She/He} was the one who’d hung them.
${wilt}
${has(s.flags, 'nagtapat') ? 'lola/sad: May alam ka, apo, ’di ba? Noon, may mga nagduda rin sa amin. Tumahimik kami. || You know something, apo, don’t you? Back then some of us had doubts, too. We kept quiet.' : 'lola/sad: Labindalawang taon na ang nakalipas, apo, hindi rin namin alam. At hindi rin kami nagtanong. || Twelve years ago, apo, we didn’t know either. And we didn’t ask either.'}
`),
  cast: ['mira', 'tala', 'bea', 'dani', 'lola', 'kap', 'buknoy'],
  outro: 'Salamat sa paglalaro ng Kaso 4. Subukan ding ibigay sa iba ang sampaguita. || Thank you for playing Case 4. Try giving the garland to someone else, too.',
})

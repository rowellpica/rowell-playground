// Case 3: Where Is Muning? The spoilers are in docs/CASES.md.
import type { CharId } from '../types'
import { has, heart, parseScene, type Scene } from '../engine'
import { L, makeCase } from './case'

const scenes: Record<string, Scene> = {}
const S = (id: string, who: CharId, src: string) => { scenes[id] = parseScene(id, who, src) }

// ================= LUNES =================
S('m1_lola', 'lola', `
lola/happy: Unang araw ng Setyembre! Pasko na, {me}! || First of September! That's when Christmas starts here, {me}!
-- May tumutugtog nang pamaskong kanta sa tatlong bahay. Hindi magkakasabay. || Three houses are already playing Christmas songs. None of them are in time with each other.
lola/worried: Kaso, walang laman ang puwesto ni Muning. || But Muning's spot is empty.
-- Tumingin ka sa counter. Doon laging natutulog ang pusa ng tindahan. Balahibo na lang ang naiwan. || You look at the counter. The store cat always sleeps there. Only a little fur is left.
lola/sad: Sabado, alas-otso, umalis siya. Umuulan. Mabigat na ang tiyan niya, apo. Dalawang gabi na. || She went out on Saturday at eight, in the rain. Her belly's so big now, apo. It's been two nights.
+clue m_huli
me: Hahanapin ko po siya, La. || I'll find her, Lola.
`)
S('m1_buknoy', 'buknoy', `
buknoy/sad: Pabili po ng tape. Ay, wala po pala kayong tape. Kendi na lang po. || Tape, please. Oh, you don't sell tape. Just candy, then.
order kendi:7 pay 10 | Pitong kendi po. Pabuya po. || Seven candies. They're for the reward.
-- May hawak siyang papel. “NAWAWALA: MUNING. KULAY: PUSA. PABUYA: 7 KENDI.” || He's holding a sheet of paper. “MISSING: MUNING. COLOR: CAT. REWARD: 7 CANDIES.”
choice
* Idikit natin dito mismo, sa harap. || Let's put it up right here, in front. -> dikit
* Dagdagan natin ang pabuya. || Let's make the reward bigger. -> dagdag
:dikit
+heart buknoy 1
buknoy: Dito po siya babasa. Marunong po siyang bumasa. Kaunti. || She'll read it here. She can read. A little.
end
:dagdag
+money -3
+heart buknoy 1
buknoy/shock: SAMPUNG kendi?! Kahit po ako, magpapakita na! || TEN candies?! Even I would come home for that!
end
`)
S('m1_tonyo', 'tonyo', `
-- Amoy siopao ang kanto. Nakaparada ang tricycle ni Mang Tonyo. May nakakabit na kariton. || The corner smells of siopao, warm steamed buns. Mang Tonyo's tricycle is parked there, with a cart attached.
tonyo: Toyo. Pang-siopao. || Soy sauce. For the siopao.
order toyo:2 pay 50 | Dalawang toyo. || Two soy sauce.
tonyo/happy: Bukas na ako. Mula kahapon. || I'm open now. Since yesterday.
-- Kahapon, Linggo. Isang araw pagkatapos mawala si Muning. || Yesterday was Sunday. One day after Muning went missing.
+clue m_kariton
choice
* Pabili po ng isa! || One, please! -> isa
*! Ano po ang palaman? || What's in them? -> laman
:isa
+money -15
tonyo/happy: Unang suki. || First regular customer.
-- Masarap. Talagang masarap. || It's good. It's really good.
+heart tonyo 1
end
:laman
tonyo: Baboy. || Pork.
-- Hinintay mo ang kasunod. Baboy lang talaga ang sagot. || You waited for more. Pork was the whole answer.
end
`)
S('m1_bebang', 'bebang', `
bebang/worried: Bago ang lahat. Hindi ako ang nagsimula nito. || First of all. I didn't start this one.
order kape:1 pandesal:2 pay 50 | Kape at dalawang pandesal. HINDI siopao. || Coffee and two pandesal. NOT siopao.
me: Bakit po hindi siopao? || Why not siopao?
bebang/sly: E… nawala ang pusa noong Sabado. Nagbukas ang siopao noong Linggo. Sabi nila. || Well… the cat went missing on Saturday. The siopao opened on Sunday. That's what they're saying.
+clue m_siopao
choice
*! May nakakita po ba? O hula lang? || Did anyone see it? Or is it a guess? -> nakita
*$ Ikuwento: Kahapon nga lang siya nagbukas. || Tell her: He really did open only yesterday. | clue:m_kariton -> tsismis
* Aling Bebang, si Mang Tonyo po 'yon. || Aling Bebang, this is Mang Tonyo. -> tonyo
:nakita
bebang/worried: Hula. Hinulaan ng isa, inulit ng apat, kaya lima na silang sigurado. || A guess. One person guessed, four repeated it, and now five people are sure.
-- Napatingin siya sa sarili niyang mga daliri, nagbibilang. || She looked at her own fingers, still counting.
+heart bebang 1
end
:tsismis
bebang/shock: Kahapon! Sakto! Hindi ko sasabihin kahit kanino. Maliban sa mga kumakain. || Yesterday! Exactly! I won't tell anyone. Except the people who eat.
+rumor tonyo
+heart tonyo -1
end
:tonyo
bebang/sad: Alam ko. Kaya nga ang hirap. Mas masarap ikuwento 'pag kilala mo. || I know. That's what makes it hard. It's a better story when you know the person.
+heart bebang 1
end
`)
S('m1_kap', 'kap', `
+fx tarp
kap/happy: Merry Christmas, {me}! Serbisyong may… ay. Aray. || Merry Christmas, {me}! Service with a… oh. Ouch.
order sardinas:2 softdrink:1 pay 100 | Dalawang sardinas, isang softdrink. Para sa akin. Sardinas. Para sa akin. || Two sardines, one soda. For me. The sardines. For me.
-- Puno ng gasgas ang mga kamay niya. Maninipis. Sariwa pa. || His hands are covered in scratches. Thin ones. Still fresh.
+clue m_kalmot
ask 2 -> bye
*! Ano po'ng nangyari sa kamay n'yo? || What happened to your hands? -> kamay
* Hinahanap na po ba ng barangay si Muning? || Is the barangay looking for Muning? -> hanap
* Ano po ang masasabi n'yo sa siopao? || What do you say about the siopao? -> siopao
:kamay
kap/shock: Ito? Rosas! Nagpungos ako ng rosas! Sa bakuran! Noong Sabado! || These? Roses! I was pruning my roses! In my yard! On Saturday!
me: Umuulan po noong Sabado. || It was raining on Saturday.
kap/worried: Mahilig ako sa… basang rosas. || I like my roses… wet.
+clue m_tinik
back
:hanap
kap/worried: Oo naman! Top priority! May committee! || Of course! Top priority! There's a committee!
me: Sino po ang nasa committee? || Who's on the committee?
kap/worried: …Ako. || …Me.
back
:siopao
kap/worried: May reklamo na. Kailangan kong magpatawag ng pagdinig. Biyernes, alas-sais. || There's been a complaint. I have to hold a hearing. Friday, at six.
kap/sad: Kapag napatunayan, isasara ang kariton niya. Ayaw ko sana. || If it's proven, his cart will be shut down. I wish I didn't have to.
+heart kap 1
back
:bye
if clue:m_tinik -> tapos
kap/worried: At bago mo itanong ang mga gasgas: rosas 'yan. Nagpungos ako. Noong Sabado. Sige! || And before you ask about the scratches: roses. I was pruning. On Saturday. Bye!
+clue m_tinik
:tapos
kap: Biyernes ang pagdinig kay Tonyo, {me}. Alas-sais. || Tonyo's hearing is on Friday, {me}. Six o'clock.
end
`)
S('m_n1', 'jepoy', `
-- 10:30 ng gabi. Umilaw ang cellphone. || 10:30 PM. Your phone lights up.
+fx ping
-- BALITANG KANTO: “MAY PUSA BA ANG SIOPAO? POLL.” 88% ang bumoto ng OO. Wala pang kumakain. || BALITANG KANTO: “IS THERE CAT IN THE SIOPAO? POLL.” 88% voted YES. None of them has tried one.
-- Sa labas, may bagong tarpaulin si Kapitan. “LIGTAS NA KALYE! 92 ARAW, ZERO AKSIDENTE!” || Outside, Kapitan has a new poster. “LIGTAS NA KALYE! Safe streets! 92 days, ZERO accidents!”
-- Kabibilang pa lang niya kanina. Basa pa ang pinturang 92. || He must have just updated it. The paint on the 92 is still wet.
+clue m_zero
end
`)

// ================= MARTES =================
S('m2_lovely', 'lovely', `
lovely/happy: Hi mii! New drop! Tingnan mo ang cute! || Hi bestie! New drop! Look how cute!
-- May hawak siyang isang bungkos ng keychain. Mabalahibong bola. Kulay kahel. || She's holding a bunch of keychains. Fluffy balls. Orange.
+clue m_pompom
order softdrink:1 chichirya:1 pay 50 | One softdrink, one Tsismaks. Snack bago mag-live. || One soda, one Tsismaks. A snack before my live.
choice
*! Saan po galing ang balahibo? || Where did the fur come from? -> saan
* Kahel. Tulad ni Muning. || Orange. Like Muning. -> kahel
:saan
lovely/shock: Mii. MII. Hindi! Diyos ko! Supplier! Sa Divisoria! || Bestie. BESTIE. No! Oh my God! From my supplier! In Divisoria!
lovely/worried: May tag 'yan sa bahay. Hahanapin ko. Hahanapin ko NGAYON. || There's a tag at home. I'll find it. I'll find it NOW.
+heart lovely 1
end
:kahel
lovely/shock: …Ay. || …Oh.
-- Dahan-dahan niyang itinago ang mga keychain sa likod niya. || Very slowly, she hid the keychains behind her back.
end
`)
S('m2_marivic', 'marivic', `
marivic: Magandang umaga, anak. May balita na ba sa pusa? || Good morning, dear. Any news of the cat?
order kape:1 sabon:1 pay 50 | Isang kape, isang sabon. || One coffee, one soap.
marivic/happy: Tumatanggap na ako ng pamasko. Mga parol, mga kurtina. Pati bulaklak na plastik. || I'm taking Christmas orders now. Star lanterns, curtains. Even plastic flowers.
me: Gumagawa po kayo ng bulaklak? || You make flowers?
marivic: Lahat ng rosas sa bakuran ni Kapitan, gawa ko. Plastik. Para hindi na raw niya kailangang diligan. || Every rose in Kapitan's yard is my work. Plastic. So he never has to water them, he said.
+clue m_bulaklak
choice
* Kailangan po bang pungusan ang mga 'yon? || Do those need pruning? -> pungos
* Ano po ang tingin n'yo sa tsismis kay Mang Tonyo? || What do you think of the gossip about Mang Tonyo? -> tonyo
:pungos
marivic/happy: Ang plastik? Anak, pinupunasan lang 'yon. || Plastic ones? Dear, you just wipe them.
end
:tonyo
marivic/sad: Ang taong iyon, umiiyak sa aso ng iba. Tapos sasabihin nilang ganoon? || That man cries over other people's dogs. And they say that about him?
+heart marivic 1
end
`)
S('m2_jepoy', 'jepoy', `
jepoy: Yow. Load, lods. || Yo. Load, boss.
order load:1 pay 100 | Load, fifty. May tournament. || Load, fifty. I've got a tournament.
jepoy/worried: Tungkol do'n sa poll… hindi naman sinabi ng gumawa na totoo 'yon. || About that poll… whoever made it never said it was true.
choice
*! May narinig ka ba noong Sabado ng gabi? || Did you hear anything on Saturday night? -> narinig
* Burahin na dapat 'yong poll. || That poll should come down. -> burahin
:burahin
jepoy/sad: Oo nga, e. Kaso 88% na. || Yeah, I know. But it's at 88% now.
+heart jepoy 1
:narinig
jepoy: Teka, Sabado? May narinig ako. Mga alas-nuwebe, umuulan. Preno. SKRRRT. Ang lakas. || Wait, Saturday? I heard something. Around nine, in the rain. Brakes. SKRRRT. Really loud.
jepoy: Tapos pinto ng sasakyan. Tapos may nagsabing “Hala, hala, hala.” Tapos umandar ulit. || Then a car door. Then someone going “oh no, oh no, oh no.” Then it drove off.
+clue m_preno
jepoy: Hindi ko nakita, lods. Nasa ranked ako. || I didn't see it, boss. I was in a ranked game.
end
`)
S('m2_kap', 'kap', `
kap/worried: Magandang hapon. 'Yong… dati. || Good afternoon. The… usual.
order sardinas:2 pay 100 | Dalawang sardinas ulit. Paborito ko. Araw-araw. || Two sardines again. My favorite. Every day.
-- Hindi siya makatingin sa lata. Parang nandidiri siya. || He can't look at the cans. He seems a little disgusted by them.
+clue m_sardinas
choice
* Mahilig po ba kayo sa pusa, Kap? || Do you like cats, Kap? -> pusa
*! Saan po kayo noong Sabado, mga alas-nuwebe? || Where were you on Saturday, around nine? -> sabado
:pusa
kap/shock: Pusa? AKO? Hindi! Ni hindi ako lumalapit sa pusa! Buong buhay ko! || Cats? ME? No! I never go near cats! Never in my life!
+clue m_ayaw
end
:sabado
kap/shock: Nagpapatrol! Ligtas na kalye! Walang nangyari! Zero! || On patrol! Safe streets! Nothing happened! Zero!
kap/worried: At kung pusa ang iniisip mo, hindi ako lumalapit sa pusa. Buong buhay ko. || And if you're thinking about that cat, I never go near cats. Never in my life.
+clue m_ayaw
end
`)
S('m_n2', 'tonyo', `
-- 9:45 ng gabi. Nasa kanto pa ang kariton. Umuusok pa. Puno pa. || 9:45 PM. The cart is still at the corner. Still steaming. Still full.
tonyo/sad: Dalawa ang nabenta. || Sold two.
me: Buong araw po? || All day?
tonyo/sad: Isa, sa turista. Isa, ako. || One to a tourist. One to me.
-- May iniabot siyang resibo mula sa palengke. Limang kilong baboy. Biyernes ang petsa, bago pa nawala si Muning. || He handed you a receipt from the market. Five kilos of pork. Dated Friday, before Muning went missing.
+clue m_baboy
tonyo: Walang humihingi niyan. Puro tingin lang. || Nobody asks for that. They just stare.
end
`)

// ================= MIYERKULES (ulan) =================
S('m3_sir', 'sir', `
sir: Magandang umaga, {me}. Dalawang kape, kung maaari. May kausap akong basa. || Good morning, {me}. Two coffees, if I may. I am sharing with someone who is wet.
-- Nakaupo si Mang Tonyo sa ilalim ng bubong, katabi ang kariton niya. || Mang Tonyo is sitting under the roof, beside his cart.
order kape:2 pandesal:4 pay 50 | Dalawang kape, apat na pandesal. || Two coffees, four pandesal.
-- Napatingin siya sa listahan ng benta mo. || He glanced at your sales list.
sir: Apat na sardinas para kay Boyet? Kakaiba. || Four sardines for Boyet? How strange.
me: Bakit po, Sir? || Why, Sir?
sir/worried: Allergic siya sa isda. Grade 3 siya noon. Isang kagat ng tuyo, at namaga ang mukha niya na parang siopao. || He is allergic to fish. He was in Grade 3. One bite of dried fish, and his face swelled up like a siopao.
sir: Ako mismo ang nagdala sa kaniya sa klinika. || I carried him to the clinic myself.
+clue m_allergy
choice
* Baka po gumaling na siya. || Maybe he got over it. -> galing
* Para kanino po kaya ang sardinas? || Then who are the sardines for? -> kanino
:galing
sir/happy: Noong Pasko, nahawakan lang niya ang patis, umiyak na siya. || Last Christmas he only touched the fish sauce, and he cried.
end
:kanino
sir: Magandang tanong. Itanong mo nang mahinahon. || A good question. Ask it nang mahinahon. Gently.
+heart sir 1
end
`)
S('m3_tonyo', 'tonyo', `
if rumor:tonyo -> tsismis
goto bili
:tsismis
tonyo/sad: May nagsulat sa kariton ko. “MEOW.” || Someone wrote on my cart. “MEOW.”
:bili
tonyo: Kandila. Mahina ang ilaw ko. || A candle. My light's weak.
order kandila:2 pay 20 | Dalawang kandila. || Two candles.
me: Kayo po ang gumagawa ng mga ilaw ng sasakyan, 'di ba? || You fix the lights on people's cars, don't you?
tonyo: Oo. Kay Kap, noong Linggo. Patrol. Basag ang kaliwang ilaw. || Yes. Did Kap's on Sunday. The patrol car. Left headlight was smashed.
me: Ano raw po ang nangyari? || What did he say happened?
tonyo: Poste raw. || A post, he said.
tonyo/worried: Walang gasgas ang pintura. May balahibo. || No scratch on the paint. There was fur.
+clue m_ilaw
choice
* Bakit hindi n'yo po sinabi? || Why didn't you say anything? -> bakit
* Magdala po kayo ng payong. || Take an umbrella with you. -> payong
:bakit
tonyo/sad: Itinuro na nila ako. Alam ko ang pakiramdam. Ayaw kong magturo. || They already pointed at me. I know how it feels. I don't want to point.
+heart tonyo 1
end
:payong
tonyo/happy: …Salamat. Ibabalik ko. || …Thanks. I'll bring it back.
+heart tonyo 1
end
`)
S('m3_buknoy', 'buknoy', `
buknoy/worried: Pabili po. Tapos may itatanong po ako. || Candy, please. And I have a question.
order kendi:2 pay 5 | Dalawang kendi po. || Two candies, please.
buknoy: Bakit po amoy Muning si Kap? || Why does Kap smell like Muning?
me: Ha? || What?
buknoy: Niyakap ko po siya kanina, kasi malungkot siya. May balahibo po sa polo niya. Kahel. || I hugged him today, because he was sad. There was fur on his shirt. Orange.
-- Binuksan niya ang palad niya. Tatlong hibla. || He opened his hand. Three hairs.
buknoy: Alam ko po ang balahibo niya. Katabi ko po siyang matulog 'pag wala si Mama. || I know her fur. She sleeps next to me when Mama's away.
+clue m_buhok
choice
* Ingatan mo 'yan. Mahalaga 'yan. || Keep those safe. They're important. -> ingat
* Uuwi siya, Buknoy. || She'll come home, Buknoy. -> uuwi
:ingat
buknoy/normal: Opo. Tatlo po 'yan. Binilang ko. || Okay. That's three. I counted.
+heart buknoy 1
end
:uuwi
buknoy/worried: Nakita n'yo po, o sabi n'yo lang? || Did you see that, or are you just saying it?
-- Wala kang naisagot. Mahusay ang tanong. || You had no answer. It was a very good question.
+heart buknoy 1
end
`)
S('m3_bebang', 'bebang', `
bebang/worried: Apatnapu na ang pirma. Hindi ako pumirma. Pinahawakan lang sa akin. || Forty signatures now. I didn't sign. They only asked me to hold it.
order kape:1 kandila:1 pay 20 | Kape at kandila. || Coffee and a candle.
choice
* Tikman n'yo po ang siopao. Sa harap ng lahat. || Eat a siopao. In front of everyone. -> tikim
*$ Ikuwento: May kahel na balahibo si Lovely. || Tell her: Lovely has orange fur. | clue:m_pompom -> lovely
* Pahiram po ng petisyon. || Let me see that petition. -> papel
:tikim
bebang/shock: Sa harap ng… Paano kung pusa? || In front of… What if it's cat?
me: Paano kung baboy? || What if it's pork?
bebang/worried: …Kung gayon, napakasama ko. Sige na nga. Biyernes. || …Then I've been awful. Oh, all right. On Friday.
+set m_tikim
+heart bebang 1
end
:lovely
bebang/shock: BALAHIBO?! Ginawang KEYCHAIN?! || FUR?! Made into KEYCHAINS?!
-- Nakaalis na siya bago mo pa maidagdag ang salitang “baka.” || She was gone before you could add the word “maybe.”
+rumor lovely
+heart lovely -1
end
:papel
-- Apatnapung pangalan. Sa hanay ng NAKITA KO, walang nagsulat. || Forty names. In the column marked I SAW IT, nobody wrote anything.
bebang/sad: Akala ko, kulang lang sa tinta. || I thought the pen had run out.
+heart bebang 1
end
`)
S('m_n3', 'lola', `
-- 11:40 ng gabi. Humihina na ang ulan. || 11:40 PM. The rain is letting up.
+fx knock
-- May sobre sa bintana. May tumatakbong yabag. Mabigat. Hinihingal. || There's an envelope at the window. Footsteps are running away. Heavy ones. Out of breath.
-- Isang litrato. Si Muning! Tulog. May benda ang isang paa. || A photo. It's Muning! Asleep. One leg is bandaged.
-- Nakahiga siya sa isang makintab na sapin. May mga letrang kita sa gilid: “…BISYONG MAY NG…” || She's lying on something shiny. You can read some letters along the edge: “…BISYONG MAY NG…”
-- Sa likod: “Buhay siya. Huwag na kayong mag-alala.” || On the back: “She's alive. Please don't worry.”
+clue m_litrato
me: La! Buhay si Muning! || Lola! Muning's alive!
end
`)

// ================= HUWEBES =================
S('m4_kap', 'kap', `
kap/sad: Sardinas. Dalawa. Saka… may gatas ba kayo? || Sardines. Two. And… do you have milk?
me: Wala po, Kap. || No, Kap.
order sardinas:2 pandesal:3 pay 100 | Dalawang sardinas, tatlong pandesal. || Two sardines, three pandesal.
-- Anim na lata na sa loob ng apat na araw. || That's six cans in four days.
kap/worried: O, sa inyo na 'to. Pantakip sa ulan. Luma ko nang tarpaulin. Marami pa ako sa bahay. || Here, take this. To keep the rain out. It's one of my old posters. I have plenty at home.
-- Binuksan mo. Nandoon ang ngiti niya. “KAP. BOYET: SERBISYONG MAY NGITI.” || You unrolled it. There was his smile. “KAP. BOYET: SERBISYONG MAY NGITI.” Service with a smile.
+clue m_slogan
choice
* Kap, okay lang po ba kayo? || Kap, are you okay? -> okay
*! Paano po kung walang kasalanan si Mang Tonyo? || What if Mang Tonyo did nothing wrong? -> tonyo
:okay
kap/sad: Hindi ako masyadong natutulog. Tuwing dalawang oras kasi… nagigising ako. || I'm not sleeping much. Every two hours I have to… wake up.
+heart kap 1
end
:tonyo
kap/sad: Alam kong wala. || I know he didn't.
kap/shock: Ibig kong sabihin, umaasa ako! Umaasa akong wala! || I mean, I hope so! I hope he didn't!
end
`)
S('m4_lovely', 'lovely', `
if rumor:lovely -> tsismis
goto bili
:tsismis
lovely/angry: Tinawag akong “cat killer” sa live, mii! Sa harap ng apat na libong tao! || They called me a “cat killer” on my live, bestie! In front of four thousand people!
:bili
lovely/happy: Nahanap ko na! Ang tag! || I found it! The tag!
order shampoo:2 pay 20 | Dalawang shampoo. Para sa buhok KO. Hindi sa balahibo. || Two shampoos. For MY hair. Not for fur.
-- “100% POLYESTER. HUWAG ILAPIT SA APOY.” || “100% POLYESTER. KEEP AWAY FROM FIRE.”
+clue m_tag
choice
* Sabi ko na nga ba. || I knew it. -> alam
*$ Ikuwento: Anim na lata ng sardinas na si Kap. || Tell her: Kap has bought six cans of sardines. | clue:m_slogan -> kap
:alam
lovely/happy: Buti ka pa. || At least you did.
+heart lovely 1
end
:kap
lovely/sly: Si Kap? Anim? E 'di ba may allergy 'yon? || Kap? Six? Isn't he allergic?
-- Pagsapit ng hapon, may nagtanong na kay Kapitan kung nagtitinda na rin siya ng siopao. || By afternoon, someone was asking Kapitan if he sells siopao too now.
+rumor kap
+heart kap -1
end
`)
S('m4_tonyo', 'tonyo', `
-- Nakatakip ang kariton. Walang usok. || The cart is covered. No steam.
tonyo/sad: Hindi ako nagluto ngayon. || Didn't cook today.
order pancit:1 pay 20 | Pancit. Pahinga muna sa siopao. || Noodles. A break from siopao.
choice
* Magluto po kayo bukas. Ako ang unang bibili. || Cook tomorrow. I'll be the first to buy. -> luto
* Alam ko pong baboy 'yon. || I know it's pork. -> baboy
:luto
tonyo/happy: …Ilan? || …How many?
me: Lahat po. || All of them.
+heart tonyo 1
+set m_luto
end
:baboy
tonyo: Salamat. Isa ka na. Kulang pa ng apatnapu. || Thanks. That's one of you. Forty to go.
+heart tonyo 1
end
`)
S('m4_jepoy', 'jepoy', `
jepoy/sad: Burado na 'yong poll. Kaso may nag-screenshot. Laging may nag-screenshot. || The poll's deleted. But someone took a screenshot. Someone always does.
order pancit:1 softdrink:1 pay 50 | Pancit at softdrink. || Noodles and a soda.
me: Ipinakita ko sa kanila ang litrato. Buhay si Muning. || I showed them the photo. Muning's alive.
jepoy/sad: Luma raw, sabi ng comments. Edited daw ang benda. Tuloy raw ang pagdinig. || The comments say it's an old photo. They say the bandage is edited. The hearing's still on.
choice
* Bukas, i-live mo ang pagdinig. Buo. || Tomorrow, go live from the hearing. All of it. -> live
*! Saan ang tunog ng preno? Sa kanan o sa kaliwa? || Where did the brakes come from? Left or right? -> saan
:live
jepoy/happy: Walang edit. Kahit boring. || No edits. Even the boring parts.
+heart jepoy 1
end
:saan
jepoy: Kaliwa. Sa may barangay hall. Doon lang naman pumaparada ang patrol. || Left. By the barangay hall. The only thing that parks there is the patrol car.
+heart jepoy 1
end
`)

// ----- Thursday night: one visit -----
S('v_tonyo', 'tonyo', `
-- Nagmamasa si Mang Tonyo. Kahit walang bibili. || Mang Tonyo is kneading dough. Even with no one to buy.
tonyo: Nakakakalma. || It's calming.
tonyo/sad: Kung sino man 'yon, takot lang siya. Kita ko sa balahibo sa ilaw. May pumunas. Paulit-ulit. || Whoever it was, they're just scared. I could tell from that headlight. Somebody wiped it. Over and over.
end
`)
S('v_lovely', 'lovely', `
-- Isa-isang tinitingnan ni Lovely ang tag ng apatnapung keychain. || Lovely is checking the tags on forty keychains.
lovely/sad: Alam mo, mii, 'pag may nawawala, naghahanap agad tayo ng masama. Baka naman may nag-aalaga lang. || You know, bestie, when something's missing, we go looking for someone bad. Maybe somebody's just taking care of her.
end
`)
S('v_marivic', 'marivic', `
-- May tinatahi siyang maliit na unan. Hugis-isda. || She's sewing a tiny pillow. It's shaped like a fish.
marivic: May nagpagawa. Apat daw. Maliliit. Ayaw sabihin kung para saan. || Someone ordered these. Four of them. Small ones. He wouldn't say what for.
marivic/happy: Binayaran niya nang doble at tumakbo. || He paid me double and ran off.
end
`)
S('v_jepoy', 'jepoy', `
-- Nakikinig si Jepoy sa recording ng laro niya noong Sabado. Bukas pala ang mic. || Jepoy is listening to a recording of his game from Saturday. His mic was on.
jepoy: Pakinggan mo, lods. SKRRRT. Tapos… “Hala, hala, hala. Serbisyong… hala.” || Listen, boss. SKRRRT. Then… “Oh no, oh no, oh no. Service with a… oh no.”
jepoy/shock: Isa lang ang nagsasalita nang ganyan. || Only one person talks like that.
end
`)
S('v_bebang', 'bebang', `
-- May isang siopao sa mesa ni Aling Bebang. Hindi pa nagagalaw. || There's one siopao on Aling Bebang's table. She hasn't touched it.
bebang/worried: Isang oras ko na siyang tinitingnan. || I've been staring at it for an hour.
bebang/happy: Kumagat ako nang kaunti. {me}… ang sarap. Baboy. Baboy talaga! || I took a tiny bite. {me}… it's delicious. It's pork. It's really pork!
+set m_tikim
+heart bebang 1
end
`)
S('v_sir', 'sir', `
-- May tsinetsekang mga papel si Sir. Pula ang tinta. || Sir is checking papers. In red ink.
sir: Mabait na bata si Boyet. Kapag nakabasag siya noon, itinatago niya ang basag. Hindi dahil masama siya. || Boyet was a good boy. When he broke something, he would hide the pieces. Not because he was bad.
sir/sad: Dahil ayaw niyang may malungkot sa kaniya. || Because he could not bear to disappoint anyone.
end
`)
S('v_kap', 'kap', `
-- Madilim ang bahay ni Kapitan. May ilaw sa kusina. May naririnig kang maliit na tunog. || Kapitan's house is dark. There's a light in the kitchen. You can hear a very small sound.
kap/shock: {me}! Gabi na! Walang tao rito! Ako lang! || {me}! It's late! Nobody's here! Just me!
if core:3 -> alam
me: Kap, may alam po ba kayo kay Muning? || Kap, do you know something about Muning?
kap/worried: Ang barangay ay… patuloy na… nag-iimbestiga. || The barangay is… continuing to… investigate.
-- Pinagpapawisan siya. Pero kulang pa ang hawak mo. || He's sweating. But you don't have enough yet.
end
:alam
me: Kap. Nandito po siya, 'di ba? || Kap. She's here, isn't she?
-- “Meow,” sabi ng kusina. || “Meow,” said the kitchen.
kap/sad: …Paano mo nalaman? || …How did you know?
choice
* Plastik po ang mga rosas n'yo. || Your roses are plastic. | ins:m_plastik -> plastik
* Allergic po kayo sa isda. || You're allergic to fish. | ins:m_isda -> isda
* Ang patrol po ang pumreno noong Sabado. || It was the patrol car that braked on Saturday. | ins:m_patrol -> patrol
* Nakahiga po siya sa ngiti n'yo. || She's lying on your smile. | ins:m_higaan -> higaan
* May balahibo po niya ang polo n'yo. || Her fur is on your shirt. | ins:m_polo -> polo
:plastik
kap/sad: Hindi ko naisip 'yon. Ang ganda kasi ng pagkakagawa. || I didn't think of that. She makes them so well.
goto kuwento
:isda
kap/sad: Naka-gloves ako 'pag nagbubukas. Naka-gloves at naka-goggles. || I wear gloves to open the cans. Gloves and goggles.
goto kuwento
:patrol
kap/sad: Isang segundo lang akong tumingin sa speech ko. Isang segundo. || I looked down at my speech for one second. One second.
goto kuwento
:higaan
kap/sad: 'Yon lang ang malambot na mayroon ako. Marami. || They're the only soft thing I had. I had a lot of them.
goto kuwento
:polo
kap/sad: Dito siya natutulog sa dibdib ko. Ayaw niya sa kahon. || She sleeps right here on my chest. She doesn't like the box.
:kuwento
-- Binuksan niya ang ilaw. Si Muning, nakahiga sa apat na tarpaulin. At apat na kuting, kasinliit ng pandesal. || He turned on the light. There was Muning, on a bed of four posters. And four kittens, each as small as a pandesal.
kap/sad: Tumawid siya sa ulan. Hindi ko nakita. Dinala ko agad sa beterinaryo sa bayan. Bali ang paa niya. || She crossed in the rain. I didn't see her. I took her straight to the vet in town. Her leg was broken.
kap: Noong Linggo ng madaling-araw, nanganak siya. Dito mismo. Hindi ko alam ang gagawin. Nag-video ako ng “paano.” || She gave birth before dawn on Sunday. Right here. I didn't know what to do. I looked up “how to” videos.
me: Bakit hindi n'yo po sinabi sa amin? || Why didn't you tell us?
kap/sad: 92 araw, {me}. Zero aksidente. Ako ang una. Ako pa. || 92 days, {me}. Zero accidents. I was the first. Me, of all people.
kap/sad: Akala ko, dalawang araw lang. Tapos siopao na ang usapan. Tapos ako na ang magpaparusa kay Tonyo para sa ginawa ko. || I thought it'd be two days. Then came the siopao talk. And now I'm the one who has to punish Tonyo for what I did.
+set nagtapat
choice
* Kayo po ang may mikropono bukas. Gamitin n'yo. || You'll have the microphone tomorrow. Use it. -> sama
* Bukas, sasabihin ko sa lahat. Para kay Mang Tonyo. || Tomorrow I'll tell everyone. For Mang Tonyo. -> sabi
* Iuuwi ko po siya ngayong gabi. Sasabihin kong bumalik siya. || I'll take her home tonight. I'll say she came back. -> lihim
:sama
kap/worried: Hindi na nila ako iboboto. || They'll never vote for me again.
me: Baka po. Pero makakatulog na kayo. || Maybe not. But you'll be able to sleep.
kap/sad: …Gaano katagal? || …For how long?
me: Hanggang magutom ulit ang mga kuting. || Until the kittens get hungry again.
+set plano_sama
end
:sabi
kap/sad: Karapatan ni Tonyo 'yon. || Tonyo deserves that.
-- Inayos niya ang kumot ng mga kuting. Tarpaulin din iyon. || He straightened the kittens' blanket. It was another poster.
+set plano_sabi
end
:lihim
kap/shock: Gagawin mo 'yon para sa akin? || You'd do that for me?
me: Para po kay Muning. || For Muning.
-- Limang pusa sa isang kahon ng sardinas. Ang bigat ng maliliit na bagay. || Five cats in one sardine box. Small things can be so heavy.
+set plano_lihim
end
`)

// ================= BIYERNES =================
S('m5_buknoy', 'buknoy', `
if flag:plano_lihim -> uwi
buknoy/sad: Kinain ko na po ang pabuya. Isa-isa. Bawat gabi. || I ate the reward. One by one. One each night.
goto bili
:uwi
buknoy/happy: UMUWI SIYA! At may APAT na maliliit na siya! || SHE CAME HOME! And there are FOUR little hers!
:bili
order kendi:7 pay 10 | Pitong kendi po. Bagong pabuya. || Seven candies, please. A new reward.
if flag:plano_lihim -> bayad
me: Totoo 'yong litrato, Buknoy. Buhay siya. || That photo is real, Buknoy. She's alive.
buknoy/happy: Nakita! Hindi sabi! || You saw! Not just said!
end
:bayad
buknoy: Para po sa nakakita. Sino po ba? || It's for the one who found her. Who was it?
-- Pitong kendi. Hindi mo matanggap. || Seven candies. You couldn't bring yourself to take them.
end
`)
S('m5_tonyo', 'tonyo', `
tonyo: Naka-polo ako. || I wore a good shirt.
order kape:1 toyo:1 pay 50 | Kape. Toyo. || Coffee. Soy sauce.
me: Toyo po? || Soy sauce?
if flag:m_luto -> luto
tonyo: Kung sakaling bukas pa ako bukas. || In case I'm still open tomorrow.
end
:luto
tonyo/happy: Nagluto ako. Animnapu. Sabi mo, lahat. || I cooked. Sixty of them. You said all.
end
`)

export const CASE3 = makeCase({
  no: 3, title: 'Nasaan si Muning? || Where Is Muning?', pitch: 'Nawala ang pusa ng tindahan. Kinabukasan, may bagong tindang siopao. || The store cat is missing. The next day, someone starts selling siopao.', culprit: 'kap',
  month: 'SETYEMBRE || SEPTEMBER', date: 0, lastDay: 'Pagdinig na! || Hearing day!', scenes,
  days: [
    { name: 'Lunes || Monday', title: 'Pasko na, Wala si Muning || Christmas Without Muning', weather: 'araw', queue: ['m1_lola', 'm1_buknoy', 'x', 'm1_tonyo', 'm1_bebang', 'x', 'm1_kap'], night: 'm_n1' },
    { name: 'Martes || Tuesday', title: 'Balahibo || Fur', weather: 'araw', queue: ['x', 'm2_lovely', 'm2_marivic', 'x', 'm2_jepoy', 'x', 'm2_kap'], night: 'm_n2' },
    { name: 'Miyerkules || Wednesday', title: 'Zero Aksidente || Zero Accidents', weather: 'ulan', queue: ['m3_sir', 'x', 'm3_tonyo', 'm3_buknoy', 'x', 'm3_bebang'], night: 'm_n3' },
    { name: 'Huwebes || Thursday', title: 'Anim na Lata || Six Cans', weather: 'araw', queue: ['x', 'm4_kap', 'm4_lovely', 'x', 'm4_tonyo', 'm4_jepoy'], night: 'visit' },
    { name: 'Biyernes || Friday', title: 'Ang Pagdinig || The Hearing', weather: 'araw', queue: ['m5_buknoy', 'x', 'm5_tonyo'], night: '' },
  ],
  clues: {
    m_huli: { title: 'Huling nakita si Muning || When Muning was last seen', text: 'Sabado, 8:00 ng gabi. Lumabas siya sa ulan. Mabigat na ang tiyan niya. || Saturday, 8:00 PM. She went out into the rain. Her belly was very big.', kind: 'nakita', icon: 'paw', from: 'Lola Caring' },
    m_kariton: { title: 'Bagong siopao || The new siopao cart', text: 'Nagbukas si Mang Tonyo ng siopao noong Linggo, isang araw matapos mawala si Muning. || Mang Tonyo started selling siopao on Sunday, a day after Muning went missing.', kind: 'nakita', icon: 'siopao', from: 'Mang Tonyo' },
    m_siopao: { title: '“Siopao na raw” || “She’s siopao now”', text: 'Ginawa raw siopao si Muning. Hula ng isa, inulit ng apat. || They say Muning was made into siopao. One person guessed it, four repeated it.', kind: 'sabi', icon: 'mouth', from: 'Aling Bebang' },
    m_kalmot: { title: 'Mga gasgas ni Kapitan || Kapitan’s scratches', text: 'Puno ng maninipis at sariwang gasgas ang mga kamay niya. || His hands are covered in thin, fresh scratches.', kind: 'nakita', icon: 'scratch', from: 'Ikaw mismo || You' },
    m_tinik: { title: '“Rosas lang” || “Just roses”', text: 'Nagpungos daw siya ng rosas noong Sabado. Sa ulan. || He says he was pruning his roses on Saturday. In the rain.', kind: 'sabi', icon: 'rose', from: 'Kapitan Boyet' },
    m_zero: { title: '92 araw, zero aksidente || 92 days, zero accidents', text: 'Bagong tarpaulin ni Kapitan: LIGTAS NA KALYE. Ito ang ipinagmamalaki niya ngayong eleksiyon. || Kapitan’s new SAFE STREETS poster. It’s his proudest promise this election.', kind: 'gamit', icon: 'post', from: 'Sa poste || On the lamp post' },
    m_pompom: { title: 'Kahel na balahibo || Orange fluff', text: 'May bagong tindang keychain si Lovely. Mabalahibo. Kakulay ni Muning. || Lovely is selling new keychains. They’re fluffy, and the same color as Muning.', kind: 'nakita', icon: 'pompom', from: 'Lovely' },
    m_bulaklak: { title: 'Mga rosas na plastik || Plastic roses', text: 'Gawa ni Aling Marivic ang lahat ng rosas sa bakuran ni Kapitan. || Aling Marivic made every rose in Kapitan’s yard.', kind: 'nakita', icon: 'rose', from: 'Aling Marivic' },
    m_preno: { title: 'Preno sa ulan || Brakes in the rain', text: 'Sabado, mga 9:00 ng gabi. Malakas na preno, pinto ng sasakyan, at “hala, hala, hala.” || Saturday, around 9:00 PM. Loud brakes, a car door, and “oh no, oh no, oh no.”', kind: 'nakita', icon: 'ear', from: 'Jepoy' },
    m_sardinas: { title: 'Sardinas araw-araw || Sardines every day', text: 'Dalawang lata araw-araw si Kapitan. Paborito raw niya, pero nandidiri siya sa lata. || Kapitan buys two cans a day. His favorite, he says, but he can’t stand to look at them.', kind: 'nakita', icon: 'can', from: 'Ikaw mismo || You' },
    m_ayaw: { title: '“Hindi ako lumalapit sa pusa” || “I never go near cats”', text: 'Buong buhay raw niya. Hindi mo naman siya inakusahan. || Never in his life, he says. You hadn’t accused him of anything.', kind: 'sabi', icon: 'mouth', from: 'Kapitan Boyet' },
    m_baboy: { title: 'Resibo ng baboy || A receipt for pork', text: 'Limang kilong baboy mula sa palengke. Biyernes ang petsa, bago mawala si Muning. || Five kilos of pork from the market. It’s dated Friday, before Muning went missing.', kind: 'gamit', icon: 'paper', from: 'Mang Tonyo' },
    m_allergy: { title: 'Allergic sa isda || Allergic to fish', text: 'Isang kagat ng tuyo noong Grade 3, namaga ang mukha ni Kapitan. || One bite of dried fish in Grade 3, and Kapitan’s face swelled up.', kind: 'nakita', icon: 'fish', from: 'Sir Nestor' },
    m_ilaw: { title: 'Basag na ilaw ng patrol || The smashed headlight', text: 'Inayos ni Mang Tonyo ang patrol noong Linggo. Poste raw. Pero may balahibo sa ilaw. || Mang Tonyo fixed the patrol car on Sunday. It hit a post, he was told. But there was fur on the light.', kind: 'nakita', icon: 'car', from: 'Mang Tonyo' },
    m_buhok: { title: 'Tatlong hibla || Three hairs', text: 'Kahel na balahibo mula sa polo ni Kapitan. Kilala ni Buknoy ang balahibo ni Muning. || Orange fur from Kapitan’s shirt. Buknoy knows Muning’s fur.', kind: 'gamit', icon: 'paw', from: 'Buknoy' },
    m_litrato: { title: 'Buhay si Muning! || Muning is alive!', text: 'Litrato ni Muning na may benda sa paa. Sa ilalim niya, may mga letrang “…BISYONG MAY NG…” || A photo of Muning with a bandaged leg. The letters under her say “…BISYONG MAY NG…”', kind: 'gamit', icon: 'catphoto', from: 'Isiningit sa bintana || Left at the window' },
    m_slogan: { title: 'Lumang tarpaulin || An old poster', text: '“SERBISYONG MAY NGITI.” Marami pa raw siya sa bahay. || “SERBISYONG MAY NGITI,” service with a smile. He says he has plenty more at home.', kind: 'gamit', icon: 'post', from: 'Kapitan Boyet' },
    m_tag: { title: '100% polyester', text: 'Tag ng mga keychain ni Lovely. Hindi totoong balahibo. || The tag from Lovely’s keychains. It isn’t real fur.', kind: 'gamit', icon: 'tag', from: 'Lovely' },
  },
  insights: {
    m_pork: { a: 'm_siopao', b: 'm_baboy', title: 'Baboy talaga || It really is pork', text: 'Binili ang karne bago pa nawala si Muning. Walang pusa sa siopao. || The meat was bought before Muning disappeared. There’s no cat in the siopao.', core: false },
    m_poly: { a: 'm_pompom', b: 'm_tag', title: 'Pusang polyester || A polyester cat', text: 'Galing sa pabrika ang keychain ni Lovely. Walang nasaktan kundi ang panlasa. || Lovely’s keychains came from a factory. Nothing was harmed, except good taste.', core: false },
    m_dahilan: { a: 'm_zero', b: 'm_preno', title: 'Isang aksidenteng walang nagsabi || The accident nobody mentioned', text: 'May nangyari sa loob ng 92 araw na iyon. May isang taong pinakaayaw na malaman natin iyon. || Something happened on one of those 92 days. One person least wants us to know.', core: false },
    m_plastik: { a: 'm_tinik', b: 'm_bulaklak', title: 'Hindi nakakagasgas ang plastik || Plastic doesn’t scratch', text: 'Hindi pinupungusan ang plastik na rosas. Kuko ang gumawa ng mga gasgas na iyon. || Nobody prunes plastic roses. Those scratches were made by claws.', core: true },
    m_isda: { a: 'm_sardinas', b: 'm_allergy', title: 'Para kanino ang sardinas? || Who are the sardines for?', text: 'Hindi iyon makakain ni Kapitan. May ibang kumakain sa bahay niya. || Kapitan can’t eat them. Someone else in his house does.', core: true },
    m_patrol: { a: 'm_preno', b: 'm_ilaw', title: 'Hindi poste ang nabangga || It wasn’t a post', text: 'Ang patrol ni Kapitan ang pumreno noong Sabado. May nabangga siyang may balahibo. || It was Kapitan’s patrol car that braked on Saturday. What it hit had fur.', core: true },
    m_polo: { a: 'm_buhok', b: 'm_ayaw', title: 'Lumalapit pala siya || So he does go near cats', text: 'Hindi raw siya lumalapit sa pusa. Pero may balahibo ni Muning ang polo niya. || He says he never goes near cats. But Muning’s fur is on his shirt.', core: true },
    m_higaan: { a: 'm_litrato', b: 'm_slogan', title: 'Nakahiga sa ngiti || Asleep on a smile', text: 'SER-BISYONG MAY NG-ITI. Tarpaulin ni Kapitan ang higaan ni Muning. || SER-BISYONG MAY NG-ITI. Muning’s bed is one of Kapitan’s posters.', core: true },
  },
  pairs: [['m_kalmot', 'm_bulaklak', 'm_plastik'], ['m_kalmot', 'm_ayaw', 'm_polo'], ['m_kariton', 'm_baboy', 'm_pork'], ['m_siopao', 'm_litrato', 'm_pork'], ['m_kariton', 'm_litrato', 'm_pork'], ['m_zero', 'm_ilaw', 'm_dahilan'], ['m_ilaw', 'm_litrato', 'm_patrol'], ['m_ilaw', 'm_buhok', 'm_patrol'], ['m_preno', 'm_litrato', 'm_patrol'], ['m_kalmot', 'm_buhok', 'm_polo']],
  suspects: ['tonyo', 'lovely', 'jepoy', 'marivic', 'bebang', 'sir', 'kap'], flags: ['lola_home', 'walang_pusa'],
  bios: { lola: { bio: 'Malakas na ulit. Nami-miss niya ang pusa niya. || Strong again. She misses her cat.' }, sir: { job: 'Retiradong guro || Retired teacher' }, tonyo: { job: 'Tricycle at siopao || Tricycle and siopao', bio: 'Isang salita lang kung sumagot. Masarap magluto. Walang bumibili. || Answers in one word. Cooks very well. Nobody’s buying.' } },
  rumors: { tonyo: 'Siopao? Kay Tonyo? Hindi na, ’uy. Meow daw ang tunog ’pag kinagat. || Siopao? From Tonyo? No way. They say it goes meow when you bite it.', lovely: 'Totoong pusa raw ’yong keychain ni Lovely. Bumili pa naman ako ng dalawa. || They say Lovely’s keychains are real cat. And I bought two.', kap: 'Si Kap raw, nag-iipon ng sardinas. May alam siguro siya na hindi natin alam. || They say Kap’s been hoarding sardines. He must know something we don’t.' },
  chat: ['Setyembre na! Magkano na kaya ang hamon? || It’s September! I wonder how much the Christmas ham is now.', 'Nasaan ang pusa? Siya lang ang hindi nagtatanong kung kailan ako mag-aasawa. || Where’s the cat? She’s the only one who never asks when I’m getting married.', 'Naglagay na ako ng parol. Asawa ko ang nagsabing maaga pa. Natutulog siya sa labas. || I’ve put up our Christmas lantern. My spouse said it’s too early. My spouse is sleeping outside.'],
  deskTip: 'Pumili ng dalawang bakas na magkaugnay. Simulan sa sinabi niya, saka sa alam mong totoo. || Pick two clues that belong together. Start with what someone claimed, then with what you know is true.',
  visitLead: 'Pagdinig na bukas. Kanino ka kakatok? || The hearing is tomorrow. Whose door will you knock on?', hour: ['Alas-sais ng gabi || Six in the evening', 'Simula na ang pagdinig || The hearing begins'],
  accuse: { q: 'Sino ang may kagagawan? || Who did it?', lead: 'Nakatingin ang buong kalye. Hindi na ito mababawi. || The whole street is watching. You can’t take this back.', none: 'Hindi ko po alam || I don’t know', secret: 'Kusa po siyang bumalik || She came back by herself' },
  proof: {
    when: { q: 'Ano ang nangyari kay Muning noong Sabado? || What happened to Muning on Saturday?', opts: ['Ginawa siyang siopao || She was made into siopao', 'Nabangga siya ng patrol sa ulan || The patrol car hit her in the rain', 'Naligaw siya || She got lost'], right: 1 },
    how: { q: 'Paano mo nalamang siya? Magpakita ng isang patunay. || How do you know it was him? Show one piece of proof.', right: ['m_ilaw', 'm_preno', 'm_litrato', 'm_slogan', 'm_buhok', 'm_bulaklak', 'm_allergy', 'm_kalmot', 'm_sardinas'] },
    why: { q: 'Bakit siya nanahimik? || Why did he stay quiet?', right: ['m_zero', 'm_tinik', 'm_ayaw', 'm_siopao'] },
  },
  endings: {
    nang_buo: { title: 'Siyam na Buhay || Nine Lives', line: 'Balik sa zero ang bilang. Mas marami ang pumalakpak kaysa noong 92. || The count went back to zero. It got more applause than 92 ever did.', tone: 'good' },
    totoo: { title: 'Huling Tarpaulin || The Last Poster', line: 'Umuwi si Muning. Bumaba ang ngiti sa bawat poste. || Muning came home. The smile came down from every lamp post.', tone: 'mid' },
    sagot: { title: 'Bumalik Lang || She Just Came Back', line: 'Masaya ang lahat. Halos lahat. May kariton pa ring walang pila. || Everyone was happy. Almost everyone. One cart still has no line.', tone: 'mid' },
    mali: { title: 'Lamig || Gone Cold', line: 'Walang bumibili ng siopao na pinagdudahan. || Nobody buys a siopao they once had doubts about.', tone: 'sad' },
    sabi: { title: 'Bakanteng Puwesto || The Empty Spot', line: 'May balahibo pa sa counter. Hindi mo ito pinunasan. || There’s still some fur on the counter. You never wiped it off.', tone: 'sad' },
  },
  gather: s => L(`
-- Alas-sais ng gabi. May mesa sa gitna ng kalye. May parol sa itaas nito. Setyembre pa lang. || Six in the evening. There’s a table in the middle of the street, with a Christmas lantern over it. It’s only September.
${has(s.flags, 'plano_lihim') ? '-- Nasa counter si Muning, may benda. Nasa kahon ang apat na kuting. Nakapila ang mga bata para sumilip. || Muning is on the counter, bandaged. Her four kittens are in a box. The children are lined up to peek.' : '-- Sa kabila ng mesa, nakaupo si Mang Tonyo. Naka-polo. Nasa kandungan niya ang sombrero niya. || Across the table sits Mang Tonyo. In his good shirt. His hat is on his lap.'}
kap/worried: Testing. Testing. Ang… pagdinig… tungkol sa siopao… ay bukas na. || Testing. Testing. The… hearing… about the siopao… is now open.
${has(s.flags, 'm_tikim') ? `bebang/angry: Sandali! Akin na ’yang siopao! || Hold on! Give me that siopao!
-- Kumagat si Aling Bebang. Ngumuya siya. Walang huminga. || Aling Bebang took a bite. She chewed. Nobody breathed.
bebang/happy: BABOY! Baboy talaga! At ang SARAP! Mga walanghiya tayo! || PORK! It really is pork! And it’s DELICIOUS! Shame on all of us!` : '-- Walang tumatabi kay Mang Tonyo. May naiwang tatlong upuan sa bawat gilid niya. || Nobody will sit near Mang Tonyo. There are three empty chairs on each side of him.'}
tonyo/sad: Baboy lang ’yon. || It was only pork.
kap/sad: {me}. May… may sasabihin ka ba? || {me}. Do you… do you have something to say?
`),
  confess: L(`
kap/worried: Hindi. Teka. Ako pala. Ako ang may sasabihin. || No. Wait. It’s me. I’m the one with something to say.
-- Ibinaba niya ang mikropono. Tapos kinuha niya ulit. || He put down the microphone. Then he picked it up again.
kap/sad: Walang kasalanan si Tonyo. Ako ang nakabangga kay Muning. Patrol natin. Kamay ko. || Tonyo did nothing. I’m the one who hit Muning. Our patrol car. My hands.
kap/sad: Buhay siya. Nasa bahay ko siya. Natakot ako para sa 92 ko. || She’s alive. She’s at my house. I was scared for my 92 days.
kap/sad: Hinayaan kong si Tonyo ang magbayad para sa numero ko. Tonyo… patawad. || I let Tonyo pay for my number. Tonyo… I’m sorry.
-- Matagal na tumingin si Mang Tonyo sa kaniya. || Mang Tonyo looked at him for a long time.
tonyo: Nakakain na ba siya? || Has she eaten?
kap/sad: Anim na lata. || Six cans.
tonyo/happy: Mabuti. || Good.
`),
  after: s => { const n = (['tonyo', 'lovely', 'marivic', 'jepoy', 'bebang', 'buknoy', 'sir'] as CharId[]).filter(c => heart(s, c) >= 3).length; return L(`
-- Umuwi sandali si Kapitan at bumalik na may dalang kahon. Sa loob, si Muning. At apat na kuting. || Kapitan hurried home and came back with a box. Inside was Muning. And four kittens.
buknoy/shock: ANG DAMI NIYA! || THERE’S SO MANY OF HER!
buknoy/happy: Panalo po kayo ng pitong kendi, Kap! || You win the seven candies, Kap!
-- Doon umiyak si Kapitan. Sa mikropono. Narinig hanggang munisipyo. || That’s when Kapitan cried. Into the microphone. They heard it at the town hall.
sir/happy: Noong bata ka, Boyet, itinatago mo ang bawat mabasag mo. Ngayon, hindi na. Mahusay. || When you were a boy, Boyet, you hid everything you broke. Not this time. Well done.
-- Umakyat siya sa poste at pinalitan ang tarpaulin. “1 AKSIDENTE. PATAWAD.” || He climbed the lamp post and changed the poster. “1 ACCIDENT. I’M SORRY.”
marivic: Kaya pala nagpagawa siya sa akin ng apat na maliliit na unan. Hugis-isda pa. || So that’s why he had me sew four tiny pillows. Shaped like fish, too.
${n >= 4 ? 'lovely/happy: Mga mii! Pila! Siopao ni Mang Tonyo! Mine! Mine na lahat! || Besties! Line up! Mang Tonyo’s siopao! Mine! I’m taking all of it!' : '-- May isang pumila sa kariton. Tapos dalawa. Mahina ang boses nila. “Pabili po.” || One person lined up at the cart. Then two. They asked very quietly. “One, please.”'}
bebang/happy: Ubos na! Akin ang huling tatlo! || Sold out! I got the last three!
jepoy/happy: Naka-live lahat ’yan. Walang edit. Pati ’yong iyak. || It’s all on the live. No edits. Even the crying.
lola/happy: May pangalan na ba ang mga kuting? || Do the kittens have names yet?
buknoy/happy: Opo! Nakita, Narinig, Sabi, at Siopao! || Yes! Saw, Heard, Hearsay, and Siopao!
`) },
  exposed: s => L(`
me: Kayo po, Kap. || It was you, Kap.
-- Nasa kamay pa niya ang mikropono. Umugong ito. || He was still holding the microphone. It squealed.
kap/shock: … || …
-- Sinabi mo ang lahat. Ang preno. Ang ilaw. Ang plastik na rosas. Ang sardinas. || You told them everything. The brakes. The headlight. The plastic roses. The sardines.
${has(s.flags, 'plano_lihim') ? 'kap/sad: Tama siya. Lahat. Ako ang nakabangga. Ako rin ang nanahimik. || That’s right. All of it. I hit her. And I kept quiet about it.' : 'kap/sad: Tama siya. Lahat. Buhay si Muning. Nasa kusina ko. || That’s right. All of it. Muning’s alive. She’s in my kitchen.'}
bebang/angry: At pinaupo mo si Tonyo riyan?! || And you made Tonyo sit there?!
${has(s.flags, 'plano_lihim') ? 'tonyo/sad: Tama na. Nakauwi na ang pusa. || Enough. The cat’s home.' : 'tonyo/sad: Tama na. Kunin na natin ang pusa. || Enough. Let’s go get the cat.'}
${has(s.flags, 'plano_lihim') ? '-- Tulog si Muning sa counter, katabi ang apat na kuting. Sumayaw si Buknoy nang walang tugtog. || Muning slept on the counter beside her four kittens. Buknoy danced without any music.' : '-- Umuwi si Muning, kasama ang apat na kuting. Sumayaw si Buknoy nang walang tugtog. || Muning came home with four kittens. Buknoy danced without any music.'}
-- Kinaumagahan, tinanggal ni Kapitan ang mga tarpaulin. Mag-isa. Labindalawa. || The next morning, Kapitan took down the posters. By himself. All twelve.
-- Hindi na siya tumakbo sa eleksiyon. Tuwing Sabado, may naiiwang sardinas sa bintana. || He didn’t run in the election. Every Saturday, someone leaves sardines at the window.
lola/sad: Mabuti siyang tao, apo. Mabuti rin ang ginawa mo. Minsan, nagkakabanggaan ang dalawang mabuti. || He’s a good man, apo. And you did a good thing. Sometimes two good things run into each other.
`),
  covered: s => L(`
me: Kusa po siyang bumalik. Nakita na po ninyo. Wala pong ginawang siopao. || She came back by herself. You’ve all seen her. Nobody was made into siopao.
kap/worried: Kung… kung ganoon… sarado na ang pagdinig! Walang kasalanan si Tonyo! || Then… in that case… this hearing is closed! Tonyo did nothing wrong!
-- Nagpalakpakan sila. Nagsiuwian. Walang humingi ng tawad kay Mang Tonyo. || They clapped. They went home. Nobody said sorry to Mang Tonyo.
tonyo: Sino’ng nagbenda ng paa niya? || Who bandaged her leg?
-- Tumingin siya sa iyo. Tapos kay Kapitan. Tapos sa pusa. || He looked at you. Then at Kapitan. Then at the cat.
tonyo/sad: Sige. Hindi ko na itatanong. || All right. I won’t ask.
${has(s.flags, 'm_luto') || has(s.flags, 'm_tikim') ? '-- May bumili ng siopao kinabukasan. Tatlo. Simula na rin iyon. || The next day some people bought siopao. Three of them. It’s a start.' : '-- Kinabukasan, bukas ang kariton. Walang pila. Hindi pa rin sila sigurado. || The next day, the cart was open. There was no line. People still weren’t sure.'}
-- Gabi-gabi, may naglilinis ng kariton niya. Mabigat ang yabag. Hinihingal. || Every night, someone cleans his cart. Heavy footsteps. Out of breath.
kap/sad: 97 araw na, {me}. Ang hirap bigkasin. || It’s 97 days now, {me}. It’s so hard to say out loud.
`),
  wrong: (who, s) => L(`
${({
    tonyo: `tonyo/sad: Kilala mo ako. Matagal mo na akong kilala. || You know me. You’ve known me all this time.
-- Tinanggal niya ang kariton sa tricycle. Iniwan niya ito sa kanto. Umuusok pa. || He unhooked the cart from his tricycle and left it at the corner. It was still steaming.`,
    lovely: `lovely/sad: Polyester ’yon, mii. POLYESTER. || It was polyester, bestie. POLYESTER.
-- May nagpadala sa kaniya ng apatnapung larawan ng pusa. Hindi iyon magiliw. || Someone sent her forty pictures of cats. They weren’t meant kindly.`,
    jepoy: `jepoy/shock: Ako? Narinig ko lang, lods! Sinabi ko nga sa ’yo! || Me? I only heard it, boss! I’m the one who told you!
-- Mula noon, naka-headset na siya palagi. Wala na raw siyang naririnig. || He always wears his headset now. He says he doesn’t hear anything anymore.`,
    marivic: `marivic/sad: Ako? Anak, ako ang nagsabi sa iyo ng tungkol sa mga rosas. || Me? Dear, I’m the one who told you about the roses.
-- Pinutol niya ang sinulid. Hindi na niya itinanong kung bakit. || She snipped her thread. She didn’t ask why.`,
    bebang: `bebang/shock: Ako?! Allergic ako sa… sa… wala. Wala akong palusot. Hindi lang talaga ako! || Me?! I’m allergic to… to… nothing. I have no excuse. It just wasn’t me!
-- Tumawa ang lahat. Siya lang ang hindi. || Everybody laughed. She was the only one who didn’t.`,
    sir: `sir/sad: Ako ay guro, {me}. Hindi ako nananakit ng maliliit. || I am a teacher, {me}. I do not hurt small things.
-- Hindi na dumating ang mga batang nagbabasa sa bahay niya. Pinagbawalan sila. || The children stopped coming to his house to read. Their parents wouldn’t let them.`,
  } as Partial<Record<CharId, string>>)[who] ?? ''}
kap/shock: Teka, hindi… Kasi… || Wait, no… You see…
-- Naka-on ang mikropono. Hindi niya itinuloy. || The microphone was on. He didn’t finish.
${has(s.flags, 'plano_lihim') ? '-- Pagkaraan ng isang linggo, may lumang tarpaulin sa bintana. Sa likod: “Mali ang itinuro ninyo. Ako. Patawad.” Walang pangalan. || A week later there was an old poster at the window. On the back: “You blamed the wrong person. It was me. I’m sorry.” No name.' : '-- Pagkaraan ng isang linggo, may kahon sa bintana. Limang pusa, at isang lumang tarpaulin. Walang sulat. || A week later there was a box at the window. Five cats, and an old poster. No note.'}
`),
  weak: (right, s) => L(`
${right ? `me: Kayo po, Kap. || It was you, Kap.
kap/shock: Ako?! Ano’ng… nasaan ang patunay mo? || Me?! What… where’s your proof?
-- Nagsimula ka. Pero puro “parang” at “siguro” ang lumabas. || You started to explain. But it was all “I think” and “maybe.”
kap/sad: …Kung mayroon ka lang sana. || …If only you had some.
-- Kakaiba ang pagkakasabi niya. Parang siya ang talo. || He said it strangely. As if he was the one who’d lost.` : `me: Hindi ko po alam. || I don’t know.
kap/sad: Kung ganoon… itutuloy natin ang… ang… || Then… we have to go ahead with the… the…`}
${has(s.flags, 'plano_lihim') ? `-- Walang nagsalita. Nasa counter ang pusa, buhay. Pero walang humingi ng tawad kay Mang Tonyo. || Nobody spoke. The cat was right there on the counter, alive. But nobody told Mang Tonyo they were sorry.
tonyo/sad: Uuwi na ako. || I’m going home.
-- May balahibo pa sa counter. May tanong pa sa lahat ng mukha. || There was still fur on the counter. There were still questions on every face.`
    : `${has(s.flags, 'm_tikim') ? `-- “Baboy ang isang ’yon. Paano ang iba?” Bumoto sila. Tatlumpu’t siyam sa dalawa. Isinara ang kariton. || “That one was pork. What about the rest?” They took a vote. Thirty-nine to two. The cart was shut down.
tonyo/sad: Salamat sa dalawa. || Thanks to the two.` : `-- Bumoto sila. Apatnapu sa isa. Isinara ang kariton. || They took a vote. Forty to one. The cart was shut down.
tonyo/sad: Salamat sa isa. || Thanks to the one.`}
buknoy/sad: Uuwi pa po ba siya? || Is she still coming home?
-- Nag-iwan si Lola ng sardinas sa bintana. Tuwing umaga, may laman pa rin. || Lola left some sardines at the window. Every morning, they were still there.`}
`),
  cast: ['kap', 'buknoy', 'tonyo', 'lola', 'bebang', 'marivic', 'jepoy'],
  outro: 'Salamat sa paglalaro ng Kaso 3. Natutulog na si Muning. || Thank you for playing Case 3. Muning is asleep now.',
})

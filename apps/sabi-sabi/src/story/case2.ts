// Case 2: The Queen's Gown. The spoilers are in docs/CASES.md.
import type { CharId } from '../types'
import { has, heart, parseScene, type Scene } from '../engine'
import { L, makeCase } from './case'

const scenes: Record<string, Scene> = {}
const S = (id: string, who: CharId, src: string) => { scenes[id] = parseScene(id, who, src) }

// ================= LUNES =================
S('g1_lola', 'lola', `
lola/happy: Magandang umaga, {me}. Customer muna ako ngayon. Bawal pa raw akong tumayo nang matagal. || Good morning, {me}. I'm only a customer for now. The doctor says I can't stand for long yet.
me: Upo lang po kayo, La. Ako na po ang bahala rito. || Just sit, Lola. I'll take care of things here.
lola/worried: Kawawa ang pista natin. Inulan ang parada kahapon. Sa Biyernes na raw ang lakad ng Reyna. || Our poor fiesta. Yesterday's parade was rained out. The Queen will walk on Friday instead.
lola/sad: Kung may isusuot siya. Nawala ang gown ni Marivic. || If she has something to wear. Marivic's gown is gone.
-- Asul at ginto. Tatlong linggong tinahi. Kilala iyon ng buong kalye. || Blue and gold. Three weeks of sewing. The whole street knows that gown.
lola: Makinig ka ulit, apo. May nakakita niyan. Pero mas marami ang magsasabing may nakita sila. || Listen again, apo. Someone saw something. But many more will say they did.
`)
S('g1_marivic', 'marivic', `
marivic/sad: Kape, anak. Hindi ako nakatulog. || Coffee, dear. I haven't slept.
order kape:1 sabon:1 pay 50 | Isang kape, isang sabon. 'Yong matapang. 'Yong kape, hindi 'yong sabon. || One coffee, one soap. Make it strong. The coffee, not the soap.
marivic/sad: Pagbukas ko kahapon, hubad ang maniki. Wala kahit isang sinulid. || When I opened up yesterday, the mannequin was bare. Not even a thread.
ask 2 -> bye
* Kailan n'yo po huling nakita ang gown? || When did you last see the gown? -> kailan
*! May sira po ba ang pinto? || Was the door broken? -> pinto
* Sino po sa tingin n'yo ang kumuha? || Who do you think took it? -> sino
:kailan
marivic: Sabado, alas-nuwebe ng gabi. Isinara ko ang patahian. Suot pa ng maniki. Pagbalik ko nang alas-sais, wala na. || Saturday, nine in the evening. I locked the shop. The mannequin still had it on. At six in the morning, gone.
+clue g_bintana
back
:pinto
marivic/worried: Wala. Nakakandado pa nga. Nasa ilalim ng paso ang reserbang susi. || No. It was even locked. The spare key is under the flowerpot.
me: Sino po ang may alam? || Who knows about that?
marivic/normal: Ikinuwento ni Bebang noong Pebrero. Kaya… lahat. || Bebang told a story about it in February. So… everyone.
+clue g_susi
back
:sino
marivic/sad: Ayaw kong manghula. 'Pag nagkamali ako ng tahi, natatastas ko. 'Pag nagkamali ako ng tao, hindi na. || I'd rather not guess. When I sew something wrong, I can unpick it. A wrong name, I can't.
+heart marivic 1
back
:bye
if clue:g_bintana -> tapos
marivic: Basta noong alas-nuwebe ng Sabado, nandoon pa. Kinabukasan, alas-sais, wala na. || All I know is, it was there on Saturday at nine. By six the next morning, it wasn't.
+clue g_bintana
:tapos
marivic: Salamat sa kape. Uuwi na ako. Baka bumalik nang mag-isa ang gown. || Thank you for the coffee. I'll go home. Maybe the gown will come back on its own.
end
`)
S('g1_bebang', 'bebang', `
bebang: Kape. Isa. || Coffee. One.
order kape:1 pay 20 | Isang kape nga lang. || Just one coffee.
-- Naghintay ka ng balita. Walang dumating. || You waited for the news. None came.
me: Aling Bebang? 'Yong gown po? || Aling Bebang? What about the gown?
bebang/worried: Anong gown? A, 'yon. Wala. Wala akong alam doon. || What gown? Oh, that. Nothing. I don't know anything about it.
-- Alam niya kung ilang itlog ang binili ni Mang Tonyo noong Hunyo. Pero ito, hindi niya alam? || She knows how many eggs Mang Tonyo bought in June. But this, she doesn't know?
+clue g_wala
choice
* Sino raw po ang kumuha? || Who do they say took it? -> sino
*$ Ikuwento: May buhat daw na malaking asul si Mang Tonyo. || Tell her: Mang Tonyo was carrying something big and blue. | clue:g_bigkis -> tonyo
* Okay lang po ba kayo? || Are you all right? -> okay
:sino
bebang/sly: Si Lovely raw. Sequins ang tinda, 'di ba? Narinig ko lang. || Lovely, they say. She sells sequins, right? That's just what I heard.
-- Sinabi niya iyon nang nakatingin sa sahig. || She said it while looking at the floor.
+clue g_lovely
end
:tonyo
bebang/worried: Kahapon, si Lovely raw. Ngayon, si Tonyo. Bahala na sila. || Yesterday they said it was Lovely. Today it's Tonyo. Whatever they like.
bebang/normal: Si Tonyo? Sige. Si Tonyo na lang. || Tonyo? Fine. Let it be Tonyo.
-- Hindi iyon ang karaniwang sagot ng may bagong tsismis. || That's not how she usually takes fresh gossip.
+rumor tonyo
+heart tonyo -1
+clue g_lovely
end
:okay
bebang/shock: Ako? Oo naman! Bakit, may sinasabi ba sila? || Me? Of course! Why, are they saying something?
bebang/worried: Si Lovely ang tanungin mo. Siya raw. Sige, ha. || Ask Lovely. They say it's her. Well, I'm off.
+heart bebang 1
+clue g_lovely
end
`)
S('g1_lovely', 'lovely', `
lovely/angry: Mii, sabihin mo nga sa akin. Mukha ba akong magnanakaw ng gown? || Bestie, tell me straight. Do I look like a gown thief?
order shampoo:2 softdrink:1 pay 50 | Dalawang shampoo, isang softdrink. Mag-aayos ako. Kahit walang nanonood. || Two shampoos, one soda. I'm going to look good. Even if nobody's watching.
lovely/sad: Dahil lang sequins ang tinda ko? Lahat ng kumikinang, akin na? || Just because I sell sequins? Now everything that sparkles is my fault?
choice
* May nakakita po ba sa inyo? || Did anyone see you? -> nakita
* Naniniwala po ako sa inyo. || I believe you. -> oo
:nakita
lovely/worried: Wala! Kasi wala akong ginawa! Paano ko patutunayan ang wala? || No! Because I didn't do anything! How do I prove something that didn't happen?
-- Magandang tanong. Isinulat mo iyon sa isip mo. || Good question. You made a note of it in your head.
end
:oo
lovely/happy: Totoo? Uy. Salamat. Libre shipping ka sa akin habambuhay. || Really? Aw. Thank you. You get free shipping for life.
+heart lovely 1
end
`)
S('g1_kap', 'kap', `
+fx tarp
kap/worried: {me}! Emergency! Pamangkin ko ang Reyna! Umiiyak! Pati nanay niya! Pati ako, kaunti! || {me}! Emergency! The Queen is my niece! She's crying! Her mother too! Me too, a little!
order softdrink:2 kandila:1 pay 50 | Dalawang softdrink at isang kandila. Magdarasal muna ako. || Two sodas and a candle. I'm going to pray first.
kap: Biyernes, alas-sais ang parada. Kapag walang gown, ipabubuksan ko ang lahat ng kahon ni Lovely. Sa harap ng lahat. || The parade is on Friday at six. If there's no gown, I'll have every one of Lovely's boxes opened. In front of everyone.
ask 2 -> bye
* Nasaan po ang lahat noong Sabado ng gabi? || Where was everyone on Saturday night? -> videoke
*! May nakita po ba kayong kakaiba? || Did you see anything strange? -> kakaiba
:videoke
kap/happy: Nasa videoke! Lahat! Hanggang hatinggabi! Apat na kanta ang binanatan ko! || At the videoke! Everyone! Until midnight! I sang four songs!
me: Lahat po? Sigurado kayo? || Everyone? Are you sure?
kap/worried: Nakapikit ako 'pag kumakanta. Pero oo. Lahat. Sabi nila. || I close my eyes when I sing. But yes. Everyone. So they said.
+clue g_videoke
back
:kakaiba
kap/sly: Alas-onse, papunta ako sa CR. Si Tonyo, may buhat. Malaki. Asul. || Eleven o'clock, I was going to the restroom. Tonyo was carrying something. Big. Blue.
+clue g_bigkis
back
:bye
if clue:g_videoke -> tapos
kap: Nasa videoke ang lahat noong Sabado, kaya walang nagbantay. Lahat daw, hanggang hatinggabi. || Everyone was at the videoke on Saturday, so nobody was watching. Everyone, they said, until midnight.
+clue g_videoke
:tapos
kap: Biyernes, {me}. Serbisyong may ngiti. At may luha. || Friday, {me}. Service with a smile. And tears.
end
`)
S('g_n1', 'jepoy', `
-- 9:55 ng gabi. Umilaw ang cellphone mo. || 9:55 PM. Your phone lights up.
+fx ping
-- BALITANG KANTO: “SPOTTED: ASUL NA SEQUINS SA LIVE NI LOVELY. COINCIDENCE?” 301 reactions. || BALITANG KANTO: “SPOTTED: BLUE SEQUINS ON LOVELY'S LIVE. COINCIDENCE?” 301 reactions.
-- Screenshot iyon ng live niya. Sa likod niya, may telang nakasampay. Asul. Kumikinang. || It's a screenshot of her live. Some fabric is hanging behind her. Blue. Sparkling.
+clue g_live
-- Dalawa na ang ebidensya, sabi ng comments. Isang litrato, at apatnapung taong sigurado. || The comments say that's two pieces of evidence. One photo, and forty people who are sure.
end
`)

// ================= MARTES =================
S('g2_buknoy', 'buknoy', `
buknoy/happy: Mayaman na po ako! || I'm rich!
order kendi:4 pay 5 | Apat na kendi po! Pera po 'yan, hindi po kayamanan. || Four candies, please! That's money, not my treasure.
-- Binuksan niya ang kamao niya. Labing-isang maliliit na bilog. Asul. Kumikinang. || He opened his fist. Eleven tiny circles. Blue. Sparkling.
buknoy: Napulot ko po! Sa kalsada, noong Linggo, bago umulan! || I found them! On the road, on Sunday, before it rained!
me: Saan nagsimula, Buknoy? || Where did they start, Buknoy?
buknoy: Sa pinto po ni Aling Marivic. Tapos isa, tapos isa, tapos isa. Hanggang sa may kanto. || At Aling Marivic's door. Then one, then one, then one. All the way to the corner.
buknoy/worried: Tapos wala na po. || Then no more.
+clue g_sequin
choice
* Ang galing mo, Buknoy. Ito, kendi. || You're so clever, Buknoy. Here, a candy. -> kendi
* Puwede ko bang hiramin ang isa? || Can I borrow one? -> hiram
:kendi
+money -1
+heart buknoy 1
buknoy/happy: Mas mayaman na po ako! || I'm even richer!
end
:hiram
buknoy/worried: …Isa lang po. Si Asul Number Seven. Ingatan n'yo po. || …Just one. This is Blue Number Seven. Take care of him.
+heart buknoy 1
end
`)
S('g2_tonyo', 'tonyo', `
tonyo: Pancit. || Noodles.
order pancit:1 itlog:1 pay 50 | Pancit. Itlog. || Noodles. Egg.
if rumor:tonyo -> tsismis
choice
*! Ano po ang buhat n'yo noong Sabado ng gabi? || What were you carrying on Saturday night? | clue:g_bigkis -> buhat
* Nasa videoke po ba kayo noong Sabado? || Were you at the videoke on Saturday? -> videoke
:buhat
tonyo: Trapal. || A rain cover.
me: Asul po? || Was it blue?
tonyo: Lahat ng trapal, asul. || All of them are blue.
-- May punto siya. Pero sabi lang niya iyon. || He has a point. But that's only what he says.
+heart tonyo 1
end
:videoke
tonyo: Oo. Isang kanta. || Yes. One song.
me: Ano po'ng kinanta n'yo? || What did you sing?
tonyo/worried: …Hindi mahalaga. || …Not important.
+heart tonyo 1
end
:tsismis
tonyo/angry: Hinalungkat nila ang tricycle ko. Kaninang umaga. || They searched my tricycle. This morning.
tonyo/sad: Nakatingin ang mga pasahero. || My passengers were watching.
-- Hindi mo alam kung saan titingin. || You don't know where to look.
end
`)
S('g2_lovely', 'lovely', `
lovely/sad: Hi, mii. 301 reactions. Akala ko dati, masaya 'pag nag-viral. || Hi, bestie. 301 reactions. I used to think going viral would be fun.
order pancit:1 softdrink:1 pay 50 | Pancit saka softdrink. Comfort food. || Noodles and a soda. Comfort food.
choice
*! Patingin po ako ng asul na tela sa live n'yo. || Let me see the blue fabric from your live. -> tela
* Huwag n'yo na lang pong basahin ang comments. || Just don't read the comments. -> comments
:tela
lovely/shock: 'Yong… tela? || The… fabric?
lovely/sad: Okay. Kinopya ko 'yong gown. Nilitratuhan ko sa bintana noong Sabado ng hapon. Ibebenta ko sana, “Reyna-inspired.” || Okay. I copied the gown. I took a photo of it in the window on Saturday afternoon. I was going to sell it as “Queen-inspired.”
-- Iniabot niya ang isang retaso. Plastik ang sequins. Naka-glue. || She handed you a scrap. The sequins are plastic. They're glued on.
+clue g_tela
lovely/sad: Nakakahiya kay Aling Marivic. Mas gugustuhin ko pang mapagkamalang magnanakaw. || I'm so ashamed. I'd almost rather Aling Marivic thought I was a thief.
+heart lovely 1
end
:comments
lovely/normal: Hindi ko na binabasa. Kabisado ko na, e. || I don't read them anymore. I already know them by heart.
+heart lovely 1
end
`)
S('g2_bebang', 'bebang', `
bebang/normal: Kape ulit. Saka pandesal. || Coffee again. And pandesal.
order kape:1 pandesal:2 pay 20 | Isang kape, dalawang pandesal. || One coffee, two pandesal.
-- Inubos niya ang kape. Pinunit niya ang sachet, pinatag nang maayos, at itinago sa pitaka. || She finished the coffee. She tore the sachet open, smoothed it flat, and put it in her purse.
bebang: O, bakit? Sayang ang papel. Diyan ko isinusulat ang mga bibilhin ko. || What? It's perfectly good paper. I write my shopping lists on it.
+clue g_sachet
choice
*! Ano po'ng nakita n'yo noong Sabado ng gabi? || What did you see on Saturday night? -> nakita
*$ Ikuwento: May asul na tela si Lovely. || Tell her: Lovely has blue fabric. | clue:g_live -> lovely
* May bago po bang balita? || Any news today? -> balita
:nakita
bebang/shock: Sabado? Wala! Umuwi ako nang maaga. Masakit ang ulo ko. || Saturday? Nothing! I went home early. I had a headache.
-- Si Aling Bebang. Umuwi nang maaga. Sa videoke. || Aling Bebang. Went home early. From a videoke night.
+set g_umuwi
end
:lovely
bebang/worried: Alam na nila 'yan. || They already know that.
bebang/sad: Kawawa naman si Lovely, ano? || Poor Lovely, don't you think?
-- Kumalat pa rin iyon bago magtanghali. Hindi mo alam kung kanino galing. || It still spread before noon. You don't know who passed it on.
+rumor lovely
+heart lovely -1
end
:balita
bebang/normal: Nagpalit ng kurtina sa kabila. 'Yon lang. || The neighbors changed their curtains. That's all.
-- Kurtina. Kapag kurtina na lang ang balita, may mali. || Curtains. When curtains are the only news, something is wrong.
+heart bebang 1
end
`)
S('g_n2', 'lola', `
-- 9:20 ng gabi. Nasa mesa si Lola. May binubuklat siyang lumang album. || 9:20 PM. Lola is at the table, turning the pages of an old photo album.
lola/happy: Halika, apo. Tingnan mo ang mga pista noong araw. || Come here, apo. Look at the fiestas we used to have.
-- Isang dalaga. Labinsiyam na taon siguro. May sash: REYNA NG PISTA 1978. Pero walang gown. Nakaduster lang. || A young woman. Nineteen, maybe. Her sash says FIESTA QUEEN 1978. But there's no gown. Only a house dress.
me: Bakit po siya nakaduster? || Why is she in a house dress?
lola/sad: Hindi siya natuloy. || She never got to walk.
-- Binaliktad mo ang litrato. Sulat-kamay: “Genoveva, 1978.” || You turned the photo over. In handwriting: “Genoveva, 1978.”
+clue g_larawan
me: Sino po siya, La? || Who is she, Lola?
lola/worried: Nangako akong hindi ko sasabihin. Matulog ka na. || I promised I wouldn't say. Go to sleep.
end
`)

// ================= MIYERKULES (ulan) =================
S('g3_sir', 'sir', `
sir: Magandang umaga, {me}. Kahit basa. || Good morning, {me}. A wet one.
-- May karatula si Kapitan sa poste: “NAWAWALA: GOWN. ISAULI NG MAAYOS.” Hawak na ni Sir ang pulang bolpen. || Kapitan has a sign on the post: “MISSING: GOWN. ISAULI NG MAAYOS,” return it properly. It should say NANG. Sir has his red pen out.
order pandesal:4 kape:1 pay 50 | Apat na pandesal at isang kape. Para sa mga batang nagbabasa sa bahay. || Four pandesal and a coffee. For the children who come to my house to read.
choice
* May kilala po ba kayong Genoveva? || Do you know someone named Genoveva? -> geno
* Ano po ang nangyari noong pista ng 1978? || What happened at the 1978 fiesta? -> nangyari
:geno
sir/shock: Matagal ko nang hindi naririnig ang buong pangalang iyan. || It is a long time since I heard that name in full.
:nangyari
sir/sad: Labingwalo ako noon. Tatlong araw bago ang pista, may nagsabing nakipagtanan daw ang Reyna. || I was eighteen. Three days before the fiesta, someone said the Queen had run off with a man.
sir: Hindi totoo. Nasa bahay lang siya, nananahi. Pero walang nagtanong. Pinalitan siya kinabukasan. || It was not true. She was at home, sewing. But nobody asked her. The next day, they replaced her.
+clue g_reyna78
me: Sino po ang nagkalat? || Who started it?
sir/sad: Walang umamin. Sabi lang daw nila. || No one ever admitted it. They were only saying, they said.
sir: Huwag mong itanong kung sino siya. Hindi akin ang kuwentong iyan. || Do not ask me who she is. That story is not mine to tell.
end
`)
S('g3_jepoy', 'jepoy', `
jepoy: Yow. Load, tapos pancit. Nag-e-edit ako. || Yo. Load and noodles. I'm editing.
order load:1 pancit:1 pay 100 | Load, fifty. Isang pancit. || Load, fifty. One noodles.
jepoy/happy: Highlights ng videoke, lods! “Kap: The Concert.” Panoorin mo. || Videoke highlights, boss! “Kap: The Concert.” Watch.
+fx ping
-- 10:20 PM, Sabado. Kumakanta si Kap. Nandoon ang buong kalye. Si Lovely, si Mang Tonyo, si Aling Marivic, pumapalakpak. || 10:20 PM, Saturday. Kap is singing. The whole street is there. Lovely, Mang Tonyo and Aling Marivic are clapping.
-- Sa tabi ng speaker, may isang bakanteng upuan. May naiwang tasa ng kape at pamaypay na may mga rosas. || Beside the speaker, there's one empty chair. A coffee cup and a fan with roses on it were left there.
+clue g_bidyo
jepoy: Nandoon si Lovely buong gabi, lods. Bakit walang nagtanong sa akin? || Lovely was there all night, boss. Why did nobody ask me?
choice
* I-post mo 'yan. Para kay Lovely. || Post that. For Lovely. -> post
* Itago mo muna. Baka may iba pa riyan. || Hold on to it. There may be more in there. -> tago
:post
jepoy: G. Pero alam mo naman sila. Mas mabilis ang screenshot kaysa sorry. || On it. But you know how it is. A screenshot is faster than a sorry.
+heart jepoy 1
+heart lovely 1
end
:tago
jepoy: Copy. Detective mode. || Copy. Detective mode.
+heart jepoy 1
end
`)
S('g3_kap', 'kap', `
kap/sad: Basang-basa ang mga banderitas. Parang ako. || The fiesta flags are soaking wet. Like me.
order softdrink:1 chichirya:2 pay 50 | Isang softdrink, dalawang Tsismaks. Stress eating. || One soda, two Tsismaks. Stress eating.
kap: Fifteen thousand ang halaga ng gown na 'yon! Kaso, sino'ng bibili? Nasa bawat tarpaulin 'yon mula rito hanggang munisipyo! || That gown is worth fifteen thousand! But who would buy it? It's on every poster from here to the town hall!
-- Kung hindi maibebenta… bakit kukunin? || If it can't be sold… why take it?
+clue g_presyo
choice
*$ Ikuwento: Kinopya ni Lovely ang gown. || Tell him: Lovely copied the gown. | clue:g_tela -> lovely
*! Nakita n'yo po ba ang LAHAT sa videoke? || Did you see EVERYONE at the videoke? -> lahat
* Kumusta po ang Reyna? || How is the Queen? -> reyna
:lovely
kap/shock: Kinopya?! E 'di siya nga! || Copied it?! So it is her!
-- Hindi iyon ang sinabi mo. Pero iyon ang narinig niya. || That isn't what you said. But that's what he heard.
+rumor lovely
+heart lovely -1
+heart kap 1
end
:lahat
kap/worried: Lahat! Ibig kong sabihin… marami. Ibig kong sabihin… may palakpakan. || Everyone! I mean… a lot of people. I mean… there was clapping.
+heart kap 1
end
:reyna
kap/happy: Kumain na. Sabi niya, puwede raw siyang mag-T-shirt. Matapang na bata. || She's eating again. She says she could walk in a T-shirt. Brave kid.
+heart kap 1
end
`)
S('g3_marivic', 'marivic', `
marivic: May tela pa ako. Pero kulang na sa araw. || I still have fabric. But I've run out of days.
order kandila:2 kape:1 pay 50 | Dalawang kandila, isang kape. Magpupuyat ako. || Two candles, one coffee. I'll be up all night.
choice
* Ano po ang gagawin n'yo kapag nahanap ang kumuha? || What will you do if we find who took it? -> gagawin
* Bakit po sampaguita ang burda? || Why did you choose sampaguitas for the beading? -> burda
:gagawin
marivic/sad: Tatanungin ko kung nagustuhan niya. || I'd ask if they liked it.
marivic/normal: Totoo. Walang nagnanakaw ng pangit na tahi. || I mean it. Nobody steals ugly sewing.
+heart marivic 1
end
:burda
marivic/happy: Kasi mukhang simple, pero kapag nasa dilim, siya ang naaamoy mo. || Because it looks plain, but in the dark, it's the one you can smell.
marivic: May mga taong ganoon. Hindi mo napapansin. || Some people are like that. You don't notice them.
+heart marivic 1
end
`)
S('g_n3', 'marivic', `
-- 11:50 ng gabi. Ambon na lang ang ulan. || 11:50 PM. The rain is only a drizzle now.
+fx knock
-- May supot na papel sa bintana. Walang tao. || There's a paper bag at the window. Nobody's there.
-- Sa loob: dalawang daang piso. Isang bulaklak ng sampaguita, gawa sa beads. Malinis ang putol ng sinulid. || Inside: two hundred pesos. One sampaguita flower made of beads. The thread has been cut cleanly.
-- At isang sulat, sa likod ng pinatag na sachet ng kape. || And a note, on the back of a flattened coffee sachet.
-- “Napunit. Hindi ko sinasadya. Isinuot ko lang. Patawad, Marivic.” || “It tore. I didn't mean it. I only wore it. I'm sorry, Marivic.”
+clue g_balot
me: Isinuot… lang? || Only… wore it?
end
`)

// ================= HUWEBES =================
S('g4_lovely', 'lovely', `
if rumor:lovely -> tsismis
lovely/normal: Bukas na nila bubuksan ang mga kahon ko. || Tomorrow they open my boxes.
goto bili
:tsismis
lovely/angry: May nagdagdag pa sa tsismis tungkol sa akin. Mii, ikaw ba 'yon? || Someone's been adding to the gossip about me. Bestie, was that you?
:bili
order shampoo:1 sabon:1 pay 20 | Isang shampoo, isang sabon. Kung mapapahiya ako, mabango ako. || One shampoo, one soap. If they're going to shame me, I'll smell good.
if clue:g_tela -> may
lovely/sad: Ito, tingnan mo na. Kopya lang ang gown ko. Plastik na sequins, naka-glue. Nakakahiya, pero hindi nakaw. || Here, just look. My gown is only a copy. Plastic sequins, glued on. It's embarrassing, but it isn't stolen.
+clue g_tela
end
:may
choice
* Sabihin n'yo po kay Aling Marivic. Bago pa ang iba. || Tell Aling Marivic yourself. Before anyone else does. -> sabihin
*$ Ikuwento: Maagang umuwi si Aling Bebang noong Sabado. || Tell her: Aling Bebang went home early on Saturday. | flag:g_umuwi -> bebang
:sabihin
lovely/worried: Paano kung magalit siya? || What if she gets mad?
lovely/happy: …Sige. Mas mabuti nang sa akin manggaling. || …Okay. It's better if it comes from me.
+set g_inamin
+heart lovely 1
end
:bebang
lovely/sly: Si Aling Bebang? Umuwi? Nang MAAGA? || Aling Bebang? Went home? EARLY?
lovely/worried: Teka. Bakit ang saya ko na iba naman ang pinag-uusapan? || Wait. Why am I so happy that it's someone else's turn?
+rumor bebang
+heart bebang -1
end
`)
S('g4_tonyo', 'tonyo', `
tonyo: Kape. || Coffee.
order kape:1 pandesal:3 pay 20 | Kape. Tatlong pandesal. || Coffee. Three pandesal.
tonyo: Nakita raw akong may buhat noong Sabado. Asul. Ito. || They say I was seen carrying something on Saturday. Blue. Here.
-- Binuksan niya ang likod ng tricycle. Isang malaking trapal. Asul. May resibo pa, Sabado ang petsa. || He opened the back of the tricycle. A big rain cover. Blue. It still has the receipt, dated Saturday.
+clue g_trapal
tonyo: Para sa ulan. Para sa mga pasahero. || For the rain. For the passengers.
me: Pasensya na po kung may nagduda. || I'm sorry people doubted you.
tonyo/normal: Sanay na. Tanong muna bago turo. 'Yon lang. || Used to it. Just ask before you point. That's all.
+heart tonyo 1
end
`)
S('g4_buknoy', 'buknoy', `
-- May korona si Buknoy na gawa sa karton. Nagpapaypay siya. || Buknoy is wearing a cardboard crown. He's fanning himself.
buknoy/happy: Ako po ang Reyna! Pabili po! || I'm the Queen! Candy, please!
order kendi:3 pay 5 | Tatlong kendi para sa Kamahalan! || Three candies for Her Majesty!
me: Kaninong pamaypay 'yan? Ang ganda ng mga rosas. || Whose fan is that? The roses are pretty.
buknoy: Kay Aling Bebang po! Lagi niya pong dala. Naiwan po niya sa may speaker noong Sabado, kaya kinuha ko po para isauli. || Aling Bebang's! She always has it. She left it by the speaker on Saturday, so I got it to give it back.
buknoy/worried: Isasauli ko na po. Mamaya. || I'll give it back. Later.
+clue g_pamaypay
buknoy: Tinuruan niya po akong lumakad nang parang Reyna. Dahan-dahan daw. Parang may tubig sa ulo. || She taught me how to walk like a Queen. Slowly, she said. As if there's water on your head.
-- Paano kaya niya natutuhan iyon. || I wonder how she learned that.
end
`)
S('g4_bebang', 'bebang', `
if rumor:bebang -> alam
bebang/sad: Kape. Kulang ang dala ko. Puwede bang… ilista muna? || Coffee. I didn't bring enough. Could you… put it on the list?
goto lista
:alam
bebang/worried: May nagsabi raw na maaga akong umuwi. Sino'ng nagsabi? Hindi, huwag na. Alam ko kung paano 'yan. || Someone said I went home early. Who said it? No, never mind. I know how that goes.
bebang/sad: Kape. Ilista mo na lang muna. || Coffee. Just put it on the list for now.
:lista
+utang bebang 10
-- Binuksan mo ang listahan ni Lola. Walang “Bebang” sa letrang B. || You opened Lola's list. There's no “Bebang” under B.
bebang/normal: Sa S. Salonga. Genoveva Salonga. Walang tumatawag sa akin nang ganyan. || Under S. Salonga. Genoveva Salonga. Nobody calls me that.
+clue g_pangalan
choice
* Bagay po sa inyo ang pangalan n'yo. || Your name suits you. -> bagay
*! Naisuot n'yo na po ba ang gown na para sa Reyna? || Have you ever worn a gown made for a Queen? -> suot
:bagay
bebang/happy: Pangreyna, ano? || Fit for a queen, isn't it?
-- Nawala agad ang ngiti niya. || Her smile was gone right away.
+heart bebang 1
end
:suot
bebang/shock: …
bebang/sad: Lumalamig ang kape. || The coffee's getting cold.
-- Hindi pa niya ito nahahawakan. || She hadn't even touched it.
end
`)

// ----- Thursday night: one visit -----
S('v_tonyo', 'tonyo', `
-- Nagpupunas ng tricycle si Mang Tonyo. May mahinang kanta sa radyo. || Mang Tonyo is wiping down the tricycle. The radio is playing softly.
tonyo: Nasa videoke ako. Kumanta ako. Tanungin mo ang mga umiyak. || I was at the videoke. I sang. Ask the ones who cried.
tonyo/sad: May isang hindi pumalakpak. Wala na siya sa upuan niya. Siya lagi ang pinakamalakas pumalakpak. || One person didn't clap. She'd left her chair. She's always the loudest.
end
`)
S('v_lovely', 'lovely', `
-- Nakatupi ang kopyang gown sa kama. Mas mukha itong kawawa kaysa mukhang nakaw. || The copied gown is folded on the bed. It looks more sad than stolen.
lovely/sad: Alam mo'ng pinakamasakit? Walang nagtanong. Nagkuwento agad. || You know what hurts most? Nobody asked. They went straight to telling.
lovely: Siguro matagal nang ganito rito, ano? Bago pa ako. || I guess it's been like this here for a long time. Since before me.
end
`)
S('v_marivic', 'marivic', `
-- Bukas ang ilaw sa patahian. Hubad pa rin ang maniki. || The light is on in the sewing shop. The mannequin is still bare.
marivic: Tingnan mo ang bulaklak na ibinalik. Hindi ito hinatak. Naipit lang siguro sa pinto o tarangkahan. || Look at the flower they returned. It wasn't yanked. It probably got caught on a door, or a gate.
marivic/sad: Dahan-dahan niya itong pinutol. Para hindi lumaki ang punit. Marunong siyang manahi. || They cut it off carefully, to keep the tear from growing. This is someone who can sew.
end
`)
S('v_jepoy', 'jepoy', `
-- Sampung bintana ang bukas sa screen ni Jepoy. Lahat, si Kap na kumakanta. || Jepoy has ten windows open on his screen. All of them are Kap singing.
jepoy: Binilang ko, lods. May mga umalis at bumalik. Isang upuan lang ang hindi na binalikan, mula 10:05. || I counted, boss. People got up and came back. Only one chair stayed empty, from 10:05 on.
jepoy/worried: Alam ko kung kanino. Pero ayaw ko nang mag-post ng hula. || I know whose it is. But I'm done posting guesses.
end
`)
S('v_kap', 'kap', `
-- Nagpapraktis si Kapitan ng speech sa harap ng salamin. || Kapitan is practicing a speech in front of the mirror.
kap/worried: Paano kung wala sa mga kahon ni Lovely? Ano'ng sasabihin ko? “Joke lang”? || What if it isn't in Lovely's boxes? What do I say? “Just kidding”?
me: Puwede po kayong mag-sorry bago buksan. || You could say sorry before you open them.
kap/shock: Bago? Puwede 'yon? || Before? You can do that?
+heart kap 1
end
`)
S('v_sir', 'sir', `
-- May mga aklat-pambata sa mesa ni Sir. May mga bakas ng pandesal. || There are children's books on Sir's table, and pandesal crumbs.
sir/sad: Nandoon ako noong 1978. Narinig ko ang sabi-sabi. Hindi ko ikinalat. Pero hindi ko rin pinigilan. || I was there in 1978. I heard the talk. I did not spread it. But I did not stop it either.
sir: Akala ko, sapat na ang manahimik. Mali. Ang tahimik ay hindi laging mabait. || I thought it was enough to stay quiet. I was wrong. Quiet is not always kind.
end
`)
S('v_bebang', 'bebang', `
-- Bukas ang TV ni Aling Bebang. Walang tunog. Nakasara ang pinto ng kuwarto. || Aling Bebang's TV is on. There's no sound. The bedroom door is closed.
bebang/worried: Uy. {me}. Gabi na. May… balita ba? || Oh. {me}. It's late. Is there… news?
if core:3 -> alam
me: Aling Bebang, may alam po ba kayo sa gown? || Aling Bebang, do you know something about the gown?
bebang/sad: Kung may alam ako, ikinuwento ko na, 'di ba? Ganoon ako, 'di ba? || If I knew something, I'd have told everyone by now, right? That's what I'm like, right?
-- Parang gusto niyang sabihin mong hindi. Pero kulang pa ang hawak mo. || She seemed to want you to say no. But you don't have enough yet.
end
:alam
me: Kayo po ang nagsuot ng gown. || You're the one who wore the gown.
-- Matagal siyang hindi nagsalita. Baka iyon na ang pinakamahabang katahimikan sa buhay niya. || She didn't speak for a long time. It may be the longest silence of her life.
bebang/sad: Paano mo nalaman? || How did you know?
choice
* Tahimik po kayo. Hindi po kayo ganoon. || You went quiet. That's not like you. | ins:g_kanto -> kanto
* Naiwan n'yo po ang pamaypay n'yo. || You left your fan behind. | ins:g_upuan -> upuan
* Sa likod ng sachet ng kape n'yo isinulat. || You wrote on the back of your coffee sachet. | ins:g_sachet -> sachet
* Genoveva Salonga. Reyna ng Pista, 1978. || Genoveva Salonga. Fiesta Queen, 1978. | ins:g_genoveva -> geno
* Hindi po kayo pinalakad noon. || They never let you walk. | ins:g_sabi78 & ins:g_genoveva -> sabi78
:kanto
bebang/sad: Ang daldal ko sa lahat ng bagay. Sa sarili ko, hindi ako marunong. || I can talk about anything. I never learned how to talk about me.
goto kuwento
:upuan
bebang/sad: Regalo pa 'yon ng nanay ko. Para sa parada. Noong 1978. || My mother gave me that. For the parade. In 1978.
goto kuwento
:sachet
bebang/sad: Kuripot ako kahit sa paghingi ng tawad. || I'm a cheapskate even when I say sorry.
goto kuwento
:geno
bebang/sad: Ang tagal na mula nang may nagsabi niyan nang magkasunod. || It's been so long since anyone said those words together.
goto kuwento
:sabi78
bebang/sad: Tatlong araw na lang noon. Tapos na ang gown. || It was only three days away. My gown was finished.
:kuwento
bebang/sad: May nagsabing nakipagtanan ako. Hindi totoo. Pero mas masaya ang kuwento kaysa sa akin. || Someone said I'd run off with a man. It wasn't true. But the story was more fun than I was.
bebang: Alam mo kung ano ang natutuhan ko? Kung ikaw ang nagkukuwento, hindi ikaw ang kuwento. || Do you know what I learned? If you're the one telling the stories, you're never the story.
bebang/sad: Kaya umupo ako sa kanto. Apatnapu't pitong taon. || So I sat down at the corner. For forty-seven years.
bebang/worried: Noong Sabado, nakita ko 'yon sa bintana. Asul. Ganoon din ang akin. Sabi ko, limang minuto lang. || On Saturday, I saw it in the window. Blue. Mine was blue too. I told myself, just five minutes.
bebang/happy: Lumakad ako hanggang sa kanto. Mahaba sa akin, sumasayad ang laylayan. Walang tao. Ang ganda ko, {me}. || I walked to the corner. It was too long for me, and the hem dragged. Nobody was there. I was beautiful, {me}.
bebang/sad: Tapos sumabit sa tarangkahan ko, doon mismo sa kanto. Narinig ko ang punit. Hindi ko na alam kung paano ibabalik. || Then it caught on my gate, right there at the corner. I heard it tear. I didn't know how to bring it back.
bebang/sad: At noong si Lovely ang itinuro nila… hinayaan ko. Ako. Ginawa ko sa kaniya ang ginawa nila sa akin. || And when they pointed at Lovely… I let them. Me. I did to her what they did to me.
+set nagtapat
choice
* Bukas po, kayo ang magkuwento. Tungkol sa inyo naman. || Tomorrow, you tell the story. About you, this time. -> sama
* Bukas, sasabihin ko ang totoo. Para kay Lovely. || Tomorrow I'll tell the truth. For Lovely. -> sabi
* Ibabalik ko po ang gown ngayong gabi. Walang makakaalam. || I'll return the gown tonight. No one will know. -> lihim
:sama
bebang/shock: Tungkol sa akin? Walang makikinig sa ganoon. || About me? Nobody would listen to that.
me: Apatnapu't pitong taon n'yo po silang kinuwentuhan. May utang po sila sa inyo na isa. || You've told them stories for forty-seven years. They owe you one.
bebang/sad: …Ilista mo 'yan. || …Put that on the list.
+set plano_sama
end
:sabi
bebang/sad: Dapat lang. Ganyan din naman ako sa iba. || I deserve it. That's what I do to everyone else.
-- Inilabas niya ang gown. Nakatupi. Mas maayos pa kaysa noong bago. || She brought out the gown. Folded. Neater than when it was new.
+set plano_sabi
end
:lihim
bebang/shock: Hindi mo ikukuwento? Kahit kanino? || You won't tell? Not anyone?
me: Hindi po. || No.
bebang/sad: Paano mo nagagawa 'yon? || How do you do that?
-- Bandang alas-dos, may isinabit ka sa pinto ng patahian. || Around two in the morning, you hung something on the sewing shop's door.
+set plano_lihim
end
`)

// ================= BIYERNES =================
S('g5_buknoy', 'buknoy', `
buknoy/happy: Tagahagis po ako ng bulaklak mamaya! || I'm throwing the flowers later!
order kendi:5 pay 10 | Limang kendi po. Baka po magutom ako habang naghahagis. || Five candies, please. I might get hungry while throwing.
if flag:plano_lihim -> nasauli
buknoy: Sino po ang Reyna kung walang gown? || Who's the Queen if there's no gown?
me: Siguro… siya pa rin. || I think… she still is.
buknoy/happy: Sabi ko na po! || I knew it!
end
:nasauli
buknoy/happy: Bumalik na po ang gown! Mag-isa po siyang lumakad! || The gown came back! It walked home by itself!
end
`)
S('g5_marivic', 'marivic', `
marivic: Alas-singko pa lang, nakapila na sila. || It's only five, and they're lining up already.
order kandila:3 softdrink:1 pay 50 | Tatlong kandila, isang softdrink. || Three candles, one soda.
if flag:plano_lihim -> nasauli
marivic/worried: May alam ka na ba, anak? || Do you know something now, dear?
choice
* Opo. Mahirap pong sabihin. || Yes. It's hard to say. -> oo
* Hindi pa po ako sigurado. || I'm not sure yet. -> hindi
:nasauli
marivic/happy: Nasa pinto ko kaninang umaga. May punit. Naayos ko na. || It was on my door this morning. There was a tear. I've fixed it.
-- Tiningnan ka niya nang matagal. Hindi siya nagtanong. || She looked at you for a long time. She didn't ask.
end
:oo
marivic: Kapag mahirap sabihin, ibig sabihin iniisip mo pa ang tao. Mabuti 'yan. || If it's hard to say, you're still thinking of the person. That's good.
end
:hindi
marivic: Mas mabuti nang hindi sigurado kaysa siguradong mali. || Better unsure than surely wrong.
end
`)

const returned = `-- Nakasabit ang gown sa pinto ng patahian. Asul at ginto. Bagong tahi ang laylayan. || The gown is hanging on the sewing shop's door. Blue and gold. The hem is freshly mended.`
export const CASE2 = makeCase({
  no: 2, title: 'Ang Gown ng Reyna || The Queen’s Gown', pitch: 'Nawala ang gown isang gabi bago ang parada. Si Lovely raw. || The fiesta gown vanished the night before the parade. They say it was Lovely.', culprit: 'bebang',
  month: 'AGOSTO || AUGUST', date: 17, lastDay: 'Parada na! || Parade day!', scenes,
  days: [
    { name: 'Lunes || Monday', title: 'Ang Hubad na Maniki || The Bare Mannequin', weather: 'araw', queue: ['g1_lola', 'g1_marivic', 'x', 'g1_lovely', 'g1_kap', 'x', 'g1_bebang'], night: 'g_n1' },
    { name: 'Martes || Tuesday', title: 'Labing-isang Lentehuwela || Eleven Sequins', weather: 'araw', queue: ['x', 'g2_buknoy', 'g2_tonyo', 'x', 'g2_lovely', 'x', 'g2_bebang'], night: 'g_n2' },
    { name: 'Miyerkules || Wednesday', title: 'Reyna ng Pista, 1978 || Fiesta Queen, 1978', weather: 'ulan', queue: ['g3_sir', 'x', 'g3_jepoy', 'x', 'g3_kap', 'x', 'g3_marivic'], night: 'g_n3' },
    { name: 'Huwebes || Thursday', title: 'Ang Bakanteng Upuan || The Empty Chair', weather: 'araw', queue: ['x', 'g4_lovely', 'g4_tonyo', 'x', 'g4_buknoy', 'x', 'g4_bebang'], night: 'visit' },
    { name: 'Biyernes || Friday', title: 'Ang Parada || The Parade', weather: 'araw', queue: ['g5_buknoy', 'x', 'g5_marivic'], night: '' },
  ],
  clues: {
    g_bintana: { title: 'Nandoon pa nang alas-nuwebe || Still there at nine', text: 'Sabado, 9:00 ng gabi, suot pa ng maniki ang gown. Linggo, 6:00 ng umaga, wala na. || Saturday, 9:00 PM, the mannequin still had the gown on. Sunday, 6:00 AM, it was gone.', kind: 'nakita', icon: 'gown', from: 'Aling Marivic' },
    g_susi: { title: 'Susi sa ilalim ng paso || Key under the flowerpot', text: 'Walang sira ang pinto. Alam ng buong kalye kung nasaan ang reserbang susi. || The door wasn’t broken. The whole street knows where the spare key is.', kind: 'nakita', icon: 'lock', from: 'Aling Marivic' },
    g_lovely: { title: '“Si Lovely raw” || “They say it was Lovely”', text: 'Sequins ang tinda niya, kaya siya raw. Walang nakakita. || She sells sequins, so it must be her. Nobody saw anything.', kind: 'sabi', icon: 'mouth', from: 'Aling Bebang' },
    g_wala: { title: 'Walang balita si Aling Bebang || Aling Bebang has no news', text: 'Lagi siyang nasa kanto at alam niya ang lahat. Tungkol sa gown, wala raw siyang alam. || She’s always at the corner and knows everything. About the gown, she says she knows nothing.', kind: 'nakita', icon: 'mouth', from: 'Ikaw mismo || You' },
    g_videoke: { title: 'Nasa videoke ang lahat || Everyone was at the videoke', text: 'Lahat daw, hanggang hatinggabi. Pero nakapikit si Kapitan kapag kumakanta. || Everyone, they say, until midnight. But Kapitan closes his eyes when he sings.', kind: 'sabi', icon: 'ear', from: 'Kapitan Boyet' },
    g_bigkis: { title: 'Malaking asul na buhat || Something big and blue', text: 'Alas-onse ng gabi, may buhat si Mang Tonyo. Malaki at asul. || At eleven that night, Mang Tonyo was carrying something. It was big and blue.', kind: 'nakita', icon: 'ear', from: 'Kapitan Boyet' },
    g_live: { title: 'Asul na tela sa live || Blue fabric on the live', text: 'Screenshot ng live ni Lovely. Sa likod niya, may asul na telang kumikinang. || A screenshot of Lovely’s live. Behind her hangs some sparkling blue fabric.', kind: 'gamit', icon: 'post', from: 'Balitang Kanto' },
    g_sequin: { title: 'Labing-isang lentehuwela || Eleven sequins', text: 'Mula sa pinto ni Aling Marivic, isa-isa, hanggang sa may kanto. Doon natapos. || From Aling Marivic’s door, one by one, up to the corner. There they stop.', kind: 'gamit', icon: 'sequin', from: 'Buknoy' },
    g_tela: { title: 'Retaso ni Lovely || Lovely’s scrap of fabric', text: 'Plastik ang sequins at naka-glue. Hindi ganito ang tahi ni Aling Marivic. || The sequins are plastic and glued on. Aling Marivic doesn’t sew like this.', kind: 'gamit', icon: 'needle', from: 'Lovely' },
    g_sachet: { title: 'Pinatag na sachet || Flattened sachets', text: 'Pinapatag ni Aling Bebang ang sachet ng kape at doon nagsusulat. Sayang daw ang papel. || Aling Bebang flattens her coffee sachets and writes on them. It’s perfectly good paper, she says.', kind: 'nakita', icon: 'paper', from: 'Ikaw mismo || You' },
    g_larawan: { title: 'Lumang litrato || An old photo', text: 'Dalagang may sash na REYNA NG PISTA 1978, pero nakaduster. Sa likod: “Genoveva, 1978.” || A young woman with the sash FIESTA QUEEN 1978, but in a house dress. On the back: “Genoveva, 1978.”', kind: 'gamit', icon: 'photo2', from: 'Album ni Lola || Lola’s album' },
    g_reyna78: { title: 'Ang Reynang pinalitan || The Queen they replaced', text: 'Tatlong araw bago ang pista ng 1978, may nagkalat ng tsismis. Pinalitan ang Reyna. Walang nagtanong sa kaniya. || Three days before the 1978 fiesta, someone spread a rumor. The Queen was replaced. Nobody asked her.', kind: 'nakita', icon: 'crown', from: 'Sir Nestor' },
    g_bidyo: { title: 'Ang bakanteng upuan || The empty chair', text: 'Video ng videoke, 10:20 PM. Isang upuan ang bakante. May naiwang kape at pamaypay na may mga rosas. || Videoke video, 10:20 PM. One chair is empty. A coffee and a fan with roses were left on it.', kind: 'gamit', icon: 'phone', from: 'Jepoy' },
    g_presyo: { title: 'Hindi maibebenta || Impossible to sell', text: '₱15,000 ang halaga ng gown, pero nasa bawat tarpaulin ito. Walang bibili. || The gown is worth ₱15,000, but it’s on every poster. Nobody would buy it.', kind: 'nakita', icon: 'cash', from: 'Kapitan Boyet' },
    g_balot: { title: '“Isinuot ko lang” || “I only wore it”', text: 'Isang bulaklak na beads, ₱200, at sulat sa likod ng pinatag na sachet ng kape. || One beaded flower, ₱200, and a note on the back of a flattened coffee sachet.', kind: 'gamit', icon: 'letter', from: 'Isiningit sa bintana || Left at the window' },
    g_trapal: { title: 'Trapal || A rain cover', text: 'Asul na trapal para sa tricycle. May resibo, Sabado ang petsa. || A blue rain cover for the tricycle. The receipt is dated Saturday.', kind: 'gamit', icon: 'paper', from: 'Mang Tonyo' },
    g_pamaypay: { title: 'Pamaypay na may rosas || The fan with roses', text: 'Kay Aling Bebang. Lagi niyang dala. Naiwan niya sa tabi ng speaker noong Sabado. || It’s Aling Bebang’s. She always carries it. She left it by the speaker on Saturday.', kind: 'nakita', icon: 'fan', from: 'Buknoy' },
    g_pangalan: { title: 'Genoveva Salonga', text: 'Iyan ang buong pangalan ni Aling Bebang sa listahan ni Lola. || That’s Aling Bebang’s full name in Lola’s list.', kind: 'gamit', icon: 'list', from: 'Listahan ni Lola || Lola’s list' },
  },
  insights: {
    g_kopya: { a: 'g_live', b: 'g_tela', title: 'Kopya lang ang kay Lovely || Lovely’s is only a copy', text: 'Kopya ang nasa kaniya, at nasa videoke siya noong gabing iyon. Nahihiya siya, pero hindi siya ang kumuha. || What she has is a copy, and she was at the videoke that night. She’s ashamed, but she didn’t take it.', core: false },
    g_asul: { a: 'g_bigkis', b: 'g_trapal', title: 'Lahat ng trapal, asul || All rain covers are blue', text: 'Trapal ang buhat ni Mang Tonyo noong Sabado. Nakita nga siya, pero mali ang akala. || Mang Tonyo was carrying a rain cover on Saturday. He really was seen, but people assumed wrong.', core: false },
    g_suot: { a: 'g_balot', b: 'g_presyo', title: 'Kinuha para isuot || Taken to be worn', text: 'Hindi ito maibebenta, at hindi ito ibinenta. May taong gusto lang maging Reyna, kahit isang gabi. || It couldn’t be sold, and it wasn’t. Someone just wanted to be Queen, even for one night.', core: false },
    g_kanto: { a: 'g_sequin', b: 'g_wala', title: 'Huminto sa kanto || It stops at the corner', text: 'Sa kanto natapos ang mga lentehuwela. May laging nakaupo roon. Bakit wala siyang ikinukuwento? || The trail ends at the corner. Someone is always sitting there. Why isn’t she telling anyone about it?', core: true },
    g_upuan: { a: 'g_bidyo', b: 'g_pamaypay', title: 'Upuan ni Aling Bebang || Aling Bebang’s chair', text: 'Sa kaniya ang pamaypay, kaya sa kaniya ang bakanteng upuan. Umalis siya bago mag-10:20. || The fan is hers, so the empty chair is hers. She left before 10:20.', core: true },
    g_sachet: { a: 'g_balot', b: 'g_sachet', title: 'Papel na sayang || Perfectly good paper', text: 'Isa lang ang kilala kong nagsusulat sa pinatag na sachet ng kape. || I only know one person who writes on flattened coffee sachets.', core: true },
    g_genoveva: { a: 'g_larawan', b: 'g_pangalan', title: 'Si Genoveva ay si Bebang || Genoveva is Bebang', text: 'Ang dalagang nasa litrato ang babaeng nasa kanto. Siya ang Reyna ng 1978. || The young woman in the photo is the woman at the corner. She was the Queen of 1978.', core: true },
    g_sabi78: { a: 'g_larawan', b: 'g_reyna78', title: 'Reynang hindi nakalakad || The Queen who never walked', text: 'Tsismis ang nag-alis ng korona niya. Hindi na niya naisuot ang gown. || Gossip took her crown away. She never got to wear her gown.', core: true },
  },
  pairs: [['g_wala', 'g_pamaypay', 'g_kanto'], ['g_videoke', 'g_bidyo', 'g_upuan'], ['g_reyna78', 'g_pangalan', 'g_genoveva'], ['g_lovely', 'g_tela', 'g_kopya'], ['g_lovely', 'g_bidyo', 'g_kopya'], ['g_videoke', 'g_pamaypay', 'g_upuan'], ['g_balot', 'g_reyna78', 'g_suot']],
  suspects: ['lovely', 'tonyo', 'marivic', 'jepoy', 'kap', 'sir', 'bebang'], flags: ['lola_home'],
  bios: { lola: { bio: 'Nakauwi na mula sa ospital. Customer muna sa sarili niyang tindahan. || Home from the hospital. For now, a customer in her own store.' }, sir: { job: 'Retiradong guro || Retired teacher' }, marivic: { bio: 'Tatlong linggo niyang tinahi ang gown. Isang gabi lang itong nawala. || She sewed the gown for three weeks. It took one night to lose it.' } },
  rumors: { tonyo: 'Si Tonyo raw, may buhat na gown. Asul daw, e. Lahat ng asul, gown na ngayon. || They say Tonyo was carrying the gown. It was blue, they said. I guess everything blue is a gown now.', lovely: 'Buksan na raw ang mga kahon ni Lovely. Hindi ko alam kung bakit. Sumisigaw lang ako. || They should open Lovely’s boxes, I hear. I don’t know why. I’m just shouting along.', bebang: 'Pati si Aling Bebang, pinag-uusapan na? Sino na lang ang magkukuwento? || They’re talking about Aling Bebang too? Then who’s left to tell the stories?' },
  chat: ['Sana matuloy ang parada. Nakapagpa-parlor na ako. || I hope the parade happens. I already had my hair done.', 'Kumanta si Kap nang apat na beses noong Sabado. Dalawa roon, iisang kanta. || Kap sang four times on Saturday. Two of them were the same song.', 'Kung ako ang Reyna, naka-tsinelas ako. || If I were Queen, I’d wear slippers.'],
  deskTip: 'Pumili ng dalawang bakas na magkaugnay. Simulan sa isang bagay na nahahawakan, saka sa isang kilos na kakaiba. || Pick two clues that belong together. Start with something you can hold, then with someone acting strangely.',
  visitLead: 'Parada na bukas. Kanino ka kakatok? || The parade is tomorrow. Whose door will you knock on?', hour: ['Alas-sais ng gabi || Six in the evening', 'Nakapila na ang parada || The parade is lined up'],
  accuse: { q: 'Sino ang kumuha ng gown? || Who took the gown?', lead: 'Nakatingin ang buong parada. Hindi na ito mababawi. || The whole parade is watching. You can’t take this back.', none: 'Hindi ko po alam || I don’t know', secret: 'Nasauli na po. Huwag na nating itanong || It’s been returned. Let’s not ask' },
  proof: {
    when: { q: 'Bakit kinuha ang gown? || Why was the gown taken?', opts: ['Para ibenta || To sell it', 'Para isuot, kahit isang gabi lang || To wear it, even for one night', 'Para siraan si Aling Marivic || To ruin Aling Marivic'], right: 1 },
    how: { q: 'Paano mo nasabing siya? Magpakita ng isang patunay. || How do you know it was her? Show one piece of proof.', right: ['g_balot', 'g_sachet', 'g_bidyo', 'g_pamaypay', 'g_sequin'] },
    why: { q: 'Ano ang kinalaman niya sa gown ng Reyna? || What does a Queen’s gown have to do with her?', right: ['g_larawan', 'g_reyna78', 'g_pangalan'] },
  },
  endings: {
    nang_buo: { title: 'Mabuhay ang Reyna || Long Live the Queen', line: 'Apatnapu’t pitong taong naantala ang parada. Natuloy rin. || The parade was forty-seven years late. It happened anyway.', tone: 'good' },
    totoo: { title: 'Sira sa Laylayan || A Tear in the Hem', line: 'Nalinis ang pangalan ni Lovely. Naging kuwento ang nagkukuwento. || Lovely’s name was cleared. The storyteller became the story.', tone: 'mid' },
    sagot: { title: 'Lihim na Tahi || The Hidden Stitch', line: 'Natuloy ang parada. May isang punit na ikaw lang ang nakakaalam. || The parade went on. Only you know about one of the tears.', tone: 'mid' },
    mali: { title: 'Maling Sukat || The Wrong Fit', line: 'Isinukat mo ang kasalanan sa maling tao. Kumasya, sabi nila. || You tried the blame on the wrong person. They said it fit.', tone: 'sad' },
    sabi: { title: 'Walang Nagsuot || Nobody Wore It', line: 'May parada, may bulaklak, walang Reyna. || There was a parade, there were flowers, there was no Queen.', tone: 'sad' },
  },
  gather: s => L(`
-- Alas-sais ng gabi. Nakapila ang banda, ang mga bata, at ang mga bulaklak. || Six in the evening. The band, the children and the flowers are all lined up.
${has(s.flags, 'plano_lihim') ? returned : '-- Sa gitna, may bakanteng puwesto. Doon dapat ang Reyna. || In the middle there’s an empty space. That’s where the Queen should be.'}
kap/worried: Testing. Testing. Mga kabarangay. Walang lalakad hangga’t hindi natin nalalaman. || Testing. Testing. Neighbors. Nobody walks until we know the truth.
-- Nasa gilid ang mga kahon ni Lovely. Nakatali pa. Nakatayo siya sa harap ng mga ito. || Lovely’s boxes are off to the side, still tied shut. She’s standing in front of them.
${has(s.flags, 'g_inamin') ? `marivic: Bago n’yo buksan ang mga ’yan: inamin na sa akin ni Lovely ang nasa loob. Kopya. Pinatawad ko na. || Before you open those: Lovely already told me what’s inside. A copy. I’ve forgiven her.
lovely/sad: Salamat po, Aling Marivic. || Thank you, Aling Marivic.` : 'lovely/sad: Sige. Buksan n’yo na. Para matapos na. || Go on. Open them. Let’s get this over with.'}
kap/normal: {me}. Bago ang lahat. May sasabihin ka ba? || {me}. Before anything else. Do you have something to say?
`),
  confess: L(`
bebang/worried: Teka. Teka, teka. May kuwento ako. || Wait. Wait, wait. I have a story.
-- May umungol. “Heto na naman.” Pero hindi siya ngumiti. || Someone groaned. “Here we go again.” But she didn’t smile.
bebang/sad: Tungkol sa akin. || It’s about me.
-- Inilabas niya mula sa bayong ang gown. Asul at ginto. || Out of her shopping bag, she took the gown. Blue and gold.
bebang/sad: Ako ang kumuha. Hindi si Lovely. Isinuot ko nang limang minuto. Napunit ko. Natakot ako. || I took it. Not Lovely. I wore it for five minutes. I tore it. I got scared.
bebang/sad: Ako ang Reyna noong 1978. May nagkuwento tungkol sa akin. Hindi totoo. Walang nagtanong. || I was the Queen in 1978. Someone told a story about me. It wasn’t true. Nobody asked.
bebang/sad: Lovely, alam ko ang pakiramdam. At hinayaan ko pa rin. Patawad. || Lovely, I know how it feels. And I still let it happen. I’m sorry.
lovely/sad: …Aling Bebang. || …Aling Bebang.
sir/sad: Narinig ko iyon noong 1978, Genoveva. Hindi ako nagsalita. Patawarin mo rin ako. || I heard the talk in 1978, Genoveva. I said nothing. Forgive me too.
`),
  after: s => { const n = (['lovely', 'marivic', 'jepoy', 'tonyo', 'kap', 'buknoy'] as CharId[]).filter(c => heart(s, c) >= 3).length; return L(`
marivic: Akin na ’yan. Limang tahi lang ’yan. || Give me that. It only needs five stitches.
-- Doon mismo sa bangketa, tinahi niya ang laylayan. Walang nagsalita. || She mended the hem right there on the sidewalk. Nobody spoke.
-- Lumapit ang pamangkin ni Kapitan. Hinubad niya ang korona. || Kapitan’s niece came forward. She took off her crown.
kap/shock: Hija? Ano’ng ginagawa mo? || Dear? What are you doing?
-- “May parada pa po ako sa susunod na taon,” sabi niya. “Siya po, apatnapu’t pitong taon nang naghihintay.” || “I can walk next year,” she said. “She’s been waiting for forty-seven years.”
bebang/shock: Ako? Hindi na kasya sa akin ’yan sa liwanag! || Me? That won’t fit me in the daylight!
lovely/happy: May extra akong sequins, mii. Marami. Lalagyan natin sa gilid. || I have extra sequins, bestie. Lots. We’ll let out the sides.
buknoy/happy: Dahan-dahan po! Parang may tubig sa ulo! || Slowly! As if there’s water on your head!
-- Tumugtog ang banda. Lumakad si Genoveva Salonga mula sa kanto hanggang sa simbahan. || The band played. Genoveva Salonga walked from the corner all the way to the church.
${n >= 4 ? 'tonyo/happy: Mabuhay ang Reyna! || Long live the Queen!' : '-- Kaunti ang pumalakpak noong una. Sa may simbahan, lahat na. || Only a few clapped at first. By the church, it was everyone.'}
-- Kinabukasan, nasa kanto ulit siya. Pero dalawa na ang upuan. || The next day she was back at the corner. But now there were two chairs.
bebang/happy: Upo ka. Magtatanong muna ako bago magkuwento. || Sit down. I’ll ask first, before I tell.
`) },
  exposed: () => L(`
me: Si Aling Bebang po. || It was Aling Bebang.
-- May tumawa. Akala nila, biro. || Someone laughed. They thought it was a joke.
bebang/sad: Totoo. || It’s true.
-- Sinabi mo ang lahat. Ang mga lentehuwela. Ang upuan. Ang sachet ng kape. Ang 1978. || You told them everything. The sequins. The chair. The coffee sachet. 1978.
kap/shock: Siya ang pinakamaingay sa atin… at walang nakapansing tumahimik siya? || She’s the loudest of all of us… and nobody noticed she’d gone quiet?
lovely/angry: Isang linggong walang bumibili sa akin! Tapos kayo po pala? || Nobody’s bought a thing from me all week! And it was you?
bebang/sad: Oo. Kunin n’yo na ang kuwento. Alam ko kung gaano kasarap ’yan. || Yes. Go on, take the story. I know how good this one tastes.
-- Natuloy ang parada. Naayos ang gown. Maganda ang Reyna. || The parade went on. The gown was mended. The Queen was beautiful.
-- Kinabukasan, walang nakaupo sa kanto. Sa susunod na araw rin. || The next day, nobody was sitting at the corner. Nor the day after.
lola/sad: Dinalhan ko siya ng kape. Hindi siya nagbukas ng pinto. || I took her some coffee. She didn’t open the door.
marivic: Totoo ang sinabi mo, anak. Sana lang, siya ang unang nakapagsabi. || What you said was true, dear. I only wish she’d been the first to say it.
`),
  covered: s => L(`
me: Nasauli na po ang gown. ’Yon naman po ang mahalaga, ’di ba? || The gown’s been returned. That’s what matters, isn’t it?
kap/worried: Pero sino? || But who was it?
me: Isang taong nagsisisi. ’Yon lang po ang alam kong sigurado. || Someone who’s sorry. That’s all I can tell you for sure.
marivic/happy: Sapat na sa akin ’yan. Banda! Tugtog! || That’s enough for me. Band! Music!
-- Lumakad ang Reyna. Kumislap ang laylayan sa tamang lugar. || The Queen walked. The hem sparkled in all the right places.
-- Sa kanto, may babaeng nakatayo. Hindi siya nagkukuwento. Umiiyak siya nang nakangiti. || At the corner, a woman was standing. She wasn’t telling anyone anything. She was smiling and crying.
lovely/worried: Mii. ’Yong mga kahon ko. Iniisip pa rin nilang ako. || Bestie. My boxes. They still think it was me.
${has(s.flags, 'g_inamin') ? 'marivic: Hindi ako, Lovely. At bukas, dito ka na magtitinda sa tabi ko. || Not me, Lovely. And starting tomorrow, you’ll sell right here next to me.' : '-- Hindi mo alam ang isasagot. Iyon ang bayad sa lihim. Iba ang nagbabayad. || You had no answer. That’s the price of a secret. Someone else pays it.'}
bebang/sad: {me}. Isang kape. At… salamat. Hindi ko ikukuwento. || {me}. One coffee. And… thank you. I won’t tell a soul.
-- Sa unang pagkakataon, naniwala ka sa kaniya. || For the first time, you believed her.
`),
  wrong: (who, s) => L(`
${({
    lovely: `lovely/sad: Akala ko, naniniwala ka sa akin. || I thought you believed me.
${has(s.flags, 'g_inamin') ? '-- Binuksan pa rin nila ang mga kahon. Kopya nga. Hindi na mahalaga sa kanila. || They opened the boxes anyway. It was a copy, just as she’d said. They no longer cared.' : '-- Binuksan nila ang mga kahon. Kopya ang lumabas. Hindi na nila tiningnan nang mabuti. || They opened the boxes. Out came the copy. Nobody looked closely.'}`,
    tonyo: `tonyo/sad: Trapal ’yon. || It was a rain cover.
-- Hindi siya sumigaw. Itinupi niya ang trapal at umuwi nang mag-isa. || He didn’t shout. He folded the rain cover and went home alone.`,
    marivic: `marivic/shock: Ninakaw ko… ang sarili kong gown? || I stole… my own gown?
-- Isinara niya ang patahian. Tatlong pista na ang walang bagong damit. || She closed the sewing shop. Three fiestas have gone by with no new dresses.`,
    jepoy: `jepoy/shock: Lods, ako ang may video! Ako ang nagpakita sa ’yo ng ebidensya! || Boss, I’m the one with the video! I’m the one who showed you the evidence!
-- Binura niya ang lahat ng kuha niya. Pati ang totoo. || He deleted everything he’d ever filmed. Even the true ones.`,
    kap: `kap/shock: Ako? Pamangkin ko ang Reyna! || Me? The Queen is my niece!
-- Umiyak ulit ang pamangkin niya. Mas malakas ngayon. || His niece cried again. Louder this time.`,
    sir: `sir/sad: Hindi ako, {me}. Pero may kasalanan ako noong 1978. Tatanggapin ko na lang. || It was not me, {me}. But I did wrong in 1978. I will simply accept it.
-- Walang nakaintindi sa sinabi niya. Halos ikaw lang. || Nobody understood what he meant. Almost nobody but you.`,
  } as Partial<Record<CharId, string>>)[who] ?? ''}
bebang/worried: Teka… || Wait…
-- Bumuka ang bibig ni Aling Bebang. Unang beses na walang lumabas. || Aling Bebang’s mouth opened. For the first time ever, nothing came out.
${has(s.flags, 'plano_lihim') ? '-- Pagkaraan ng isang linggo, may sulat sa pinto ng patahian, sa likod ng sachet ng kape: “Mali kayo. Mali rin ako.” || A week later there was a note on the sewing shop’s door, on the back of a coffee sachet: “You were wrong. So was I.”' : '-- Pagkaraan ng isang linggo, may gown sa pinto ng patahian. May sulat sa sachet ng kape: “Mali kayo. Mali rin ako.” || A week later, a gown was on the sewing shop’s door, with a note on a coffee sachet: “You were wrong. So was I.”'}
`),
  weak: (right, s) => L(`
${right ? `me: Si Aling Bebang po. || It was Aling Bebang.
bebang/shock: Ako?! Sino’ng may sabi?! || Me?! Says who?!
kap/angry: May patunay ka ba? || Do you have proof?
-- Nagkuwento ka. Pero kuwento lang ang lumabas. Magaling silang lahat sa kuwento. || You told your story. But it came out as only a story. Everyone here is good at those.` : `me: Hindi ko po alam. || I don’t know.
${has(s.flags, 'g_inamin') || has(s.flags, 'plano_lihim') ? 'kap/sad: Kung ganoon, hindi natin malalaman kung sino. || Then we’ll never know who it was.' : `kap/sad: Kung ganoon, buksan ang mga kahon. || In that case, open the boxes.
lovely/sad: Sabi ko na. || I knew it.`}`}
-- Lumakad ang banda. Lumakad ang mga bata. May bakanteng puwesto sa gitna. || The band walked. The children walked. There was an empty space in the middle.
-- Naghagis pa rin ng bulaklak si Buknoy. Sa walang tao. || Buknoy threw his flowers anyway. At nobody.
lola/sad: Nangyari na ito dati, apo. Akala ko, isang beses lang. || This has happened before, apo. I thought it would only be the once.
`),
  cast: ['lovely', 'marivic', 'bebang', 'lola', 'buknoy', 'sir', 'tonyo'],
  outro: 'Salamat sa paglalaro ng Kaso 2. May bago raw post ang Balitang Kanto: “NAWAWALA ANG PUSA NG TINDAHAN.” || Thank you for playing Case 2. Balitang Kanto has a new post: “THE STORE CAT IS MISSING.”',
})

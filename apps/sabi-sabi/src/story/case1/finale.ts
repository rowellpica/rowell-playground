import type { CharId, State } from '../../types'
import { has, heart } from '../../engine'
import { L } from '../case'

export const gather = (s: State) => L(`
-- Alas-sais ng gabi. Bisperas ng pista. Nasa tapat ng tindahan ang buong kalye. || Six in the evening. Fiesta eve. The whole street is in front of the store.
-- May bumabang matanda sa tricycle ni Mang Tonyo. Mas payat. Pero siya pa rin. || An old woman steps out of Mang Tonyo’s tricycle. Thinner. But still her.
lola/happy: {me}. Ang linis ng tindahan ko. || {me}. My store is so clean.
kap/worried: Testing. Testing. Mga kabarangay. Alam ninyo kung bakit tayo nandito. || Testing. Testing. Neighbors. You know why we’re here.
${has(s.flags, 'bebang_bawi') ? `bebang/worried: Sandali, Kap. Ako muna. || Wait, Kap. Me first.
bebang/sad: Ako ang unang nagsabing si Caring ang kumuha. Wala akong nakita. Imbento ko lang. Patawad, Caring. || I was the first to say Caring took it. I saw nothing. I made it up. Forgive me, Caring.
-- Walang nagsalita. Ngayon lang yata natahimik si Aling Bebang nang kusa. || Nobody spoke. This may be the first time Aling Bebang went quiet on purpose.` : `-- May mga bulungan. “Si Caring ’yan.” “Kawawa naman ang apo.” || There are whispers. “It was Caring.” “That poor kid.”`}
kap/normal: {me}. May sasabihin ka ba? || {me}. Do you have something to say?
`)

export const confess = L(`
sir/worried: Kapitan. Kung maaari… ako na muna. || Kapitan. If I may… let me go first.
-- Tumayo si Sir Nestor. Nakaplantsa ang polo. Walang hawak na papel. || Sir Nestor stands up. His shirt is ironed. There is no paper in his hands.
sir/sad: Ako ang kumuha ng pondo. Hindi si Caring. Wala nang pera ang lata noong ibinigay ko sa kaniya. || I took the fund. Not Caring. There was no money in the tin when I gave it to her.
sir/sad: Nabaon ako sa utang sa ospital. Nahiya akong humingi ng tulong. Hinayaan kong kayo ang magturuan. || I was buried in hospital debt. I was too ashamed to ask for help. I let you blame each other.
kap/shock: Sir… kayo po? || Sir… it was you?
lola/sad: Nestor. || Nestor.
-- Lumapit si Lola. Mabagal. Walang umaawat. || Lola walks up to him. Slowly. Nobody stops her.
lola/sad: Sana sinabi mo. May listahan naman ako. || You should have told me. That’s what my list is for.
`)
export const after = (s: State) => {
  const g: [CharId, string][] = [['tonyo', 'tonyo/normal: Ako. Limang daan. || Me. Five hundred.'], ['lovely', 'lovely/happy: Magla-live ako! Lahat ng kita ngayong gabi, para sa pondo! Mine na, mga mii! || I’m going live! Everything I earn tonight goes to the fund! Type “mine,” besties!'], ['marivic', 'marivic/happy: Libre na ang gown. || The gown is free.'], ['jepoy', 'jepoy/happy: Ipo-post ko ’to. ’Yong totoo naman ngayon. || I’m posting this. A true one this time.'], ['bebang', 'bebang/happy: ’Yong pampa-kape ko, isang buwan! Sige na nga, dalawa! || My coffee money, one whole month! Oh, all right, two!'], ['kap', 'kap/happy: At… ibebenta ko ang mga tarpaulin. Puwedeng trapal! || And… I’ll sell the posters. They make good rain covers!']]
  const got = g.filter(([c]) => heart(s, c) >= 3).map(x => x[1])
  return L(`
${got.join('\n') || '-- Tahimik muna. Tapos may isang naglabas ng bente. May sumunod. || Silence at first. Then someone took out a twenty. Someone else followed.'}
buknoy/happy: Ako po, limang kendi! Kinain ko na po ’yong dalawa! || Me, five candies! I already ate two!
kap/normal: ${got.length >= 4 ? 'Tuloy ang pista. Kulang pa, pero tuloy. || The fiesta is on. We’re still short, but it’s on.' : 'Maliit na pista lang muna. Pero tuloy. || It’ll be a small fiesta for now. But it’s on.'}
sir/sad: Babayaran ko. Nang buo. Buwan-buwan, pagdating ng pensiyon. At magtuturo ako tuwing hapon. Walang bayad. || I will pay it back. Nang buo. Every month, when my pension comes. And I will teach every afternoon. For free.
-- Inilabas ni Lola ang listahan. Sa ilalim ng V, may isinulat siya. Pagkatapos, iniabot niya kay Sir ang bolpen. || Lola took out her list. Under V, she wrote something. Then she handed the pen to Sir.
lola/happy: Ikaw na ang mag-check, Nestor. Baka may mali. || You check it, Nestor. There may be a mistake.
`)
}
export const exposed = () => L(`
me: Si Sir Nestor po. || It was Sir Nestor.
-- Walang huminga. || Nobody breathed.
kap/shock: Hindi biro ’yan, {me}. Naging guro namin siya. || That’s no joke, {me}. He was our teacher.
-- Inilatag mo ang lahat. Ang tunog. Ang tape. Ang didal. Ang limang bituin. || You laid it all out. The rattle. The tape. The thimble. The five stars.
sir/normal: Tama ang lahat ng sinabi ng bata. || Everything the child said is correct.
sir/sad: Walang mali. Kahit isa. || No mistakes. Not one.
-- May sumigaw. May umiyak. May naglabas ng cellphone. || Someone shouted. Someone cried. Someone took out a phone.
lola/sad: Tama na. Tama na ’yan. Narinig na ninyo. || Enough. That’s enough. You’ve heard it.
-- Umuwi si Sir nang mag-isa. Walang humabol. || Sir went home alone. Nobody followed him.
kap/worried: Aling Caring. Patawad po. Kami po ang dapat na nahiya. || Aling Caring. We’re sorry. We’re the ones who should be ashamed.
-- Pagkaraan ng dalawang linggo, may karatula sa bahay sa dulo ng kalye. FOR SALE. || Two weeks later, there was a sign on the house at the end of the street. FOR SALE.
-- Buwan-buwan, may dumarating na sobre. Pulang tinta. Laging eksakto. || Every month, an envelope comes. Red ink. Always exact.
lola/sad: Tama ang ginawa mo, apo. Kaya lang, hindi lahat ng tama ay magaan. || You did the right thing, apo. But not every right thing is light.
`)
export const covered = (s: State) => L(`
me: Hindi ko po alam kung sino. Pero babayaran po namin ni Lola. Unti-unti. || I don’t know who took it. But Lola and I will pay for it. Little by little.
kap/shock: Inaamin ninyo? || So you admit it?
me: Hindi po. Sinasagot lang namin. || No. We’re only covering it.
-- May nagbulungan. May umiling. May tumango na parang alam na niya noon pa. || Some whispered. Some shook their heads. Some nodded, as if they’d known all along.
-- Sa likod ng lahat, may isang matandang hindi makatingin. || Behind them all, an old man can’t look up.
lola/worried: {me}… may alam ka, ’no? || {me}… you know something, don’t you?
me: Opo, La. || Yes, Lola.
lola/sad: Mabigat ba? || Is it heavy?
me: Opo. || Yes.
${s.money >= 500 ? 'lola/happy: Hala, sige. Dalawa na tayo. May naipon ka naman pala sa kaha. || Well then. Now there are two of us. And you’ve saved up quite a bit in the cash box.' : 'lola/sad: Hala, sige. Dalawa na tayo. Kaunti lang ang laman ng kaha, pero sanay ako. || Well then. Now there are two of us. There’s not much in the cash box, but I’m used to that.'}
-- Kinabukasan, may nagwalis sa tapat ng tindahan. Araw-araw na mula noon. Bago mag-alas-sais, para walang makakita. || The next day, somebody swept the front of the store. Every day since. Before six, so no one would see.
`)
const WRONG: Partial<Record<CharId, string>> = {
  tonyo: `tonyo/shock: …Ako? || …Me?
tonyo/sad: Ibinenta ko si Idol para sa ospital ng Lola mo. || I sold Idol to pay your Lola’s hospital bill.
lola/shock: Tonyo. Ikaw ’yon? || Tonyo. That was you?
-- Isinuot niya ang sombrero niya. Hindi na siya muling bumili ng pancit dito. || He put on his hat. He never bought noodles here again.`,
  lovely: `lovely/shock: Mii? Ako talaga? || Bestie? Me? Really?
-- Naka-live siya. Dalawang libo ang nanonood. Unti-unting naging zero ang “mine.” || She was live. Two thousand people were watching. One by one, the “mines” went to zero.
lovely/sad: Uutang lang sana ako, e. || I only wanted to ask for credit.`,
  marivic: `marivic/sad: Anak… akala ko, naiintindihan mo. || Dear… I thought you understood.
-- Iniwan niya ang gown sa bangko. Nakatiklop nang maayos. Walang nagsuot. || She left the gown on the bench. Neatly folded. Nobody wore it.`,
  jepoy: `jepoy/shock: Lods, hindi! Kay Mama galing ’to! May resibo! || Boss, no! My mom gave me this! There’s a receipt!
-- Kinuha ni Kapitan ang cellphone bilang “ebidensya.” Tumatawag ang mama niya. Walang sumasagot. || Kapitan took his phone as “evidence.” His mom is calling. Nobody’s picking up.`,
  kap: `kap/shock: AKO?! || ME?!
kap/sad: Resibo ko ’yan. Sariling pera. Hindi ako magaling, {me}. Pero hindi ako magnanakaw. || That’s my receipt. My own money. I’m not a great captain, {me}. But I’m not a thief.
-- Nagbitiw siya kinabukasan. Naiwan ang mga tarpaulin. Unti-unting kumupas ang ngiti. || He resigned the next day. The posters stayed. Little by little, the smile faded.`,
  bebang: `bebang/shock: Ako? Bibig lang ang malaki sa akin, ’nak, hindi bulsa! || Me? The only big thing about me is my mouth, dear, not my pockets!
-- Mula noon, wala nang nakaupo sa kanto tuwing umaga. Ang tahimik pala. || After that, nobody sat at the corner in the mornings. It turns out that’s very quiet.`,
  lola: `-- Itinuro mo si Lola. Hindi mo alam kung bakit. Siguro dahil iyon ang sinasabi ng lahat. || You pointed at Lola. You don’t know why. Maybe because that’s what everyone was saying.
lola/shock: …Apo? || …Apo?
lola/sad: Pagod na ako. Umuwi na tayo. || I’m tired. Let’s go home.
-- Hindi na muling nagbukas ang tindahan. || The store never opened again.`,
  sir: ``,
}
export const wrong = (who: CharId) => L(`
${WRONG[who]}
-- Pagkaraan ng isang buwan, may dumating na sobre. Walang pangalan. || A month later, an envelope came. No name.
-- “Hindi siya ang may sala. Alam ko nang buong-buo. Patawad.” Pulang tinta. || “You blamed the wrong person. I know it nang buong-buo, completely. Forgive me.” Red ink.
`)
export const weak = (sir: boolean) => L(`
${sir ? `me: Si Sir Nestor po. || It was Sir Nestor.
kap/angry: Si SIR? Nasaan ang patunay mo? || SIR? Where’s your proof?
-- Nagsalita ka. Pero kulang. Bawat tanong, “sabi po” ang sagot mo. || You talked. But it wasn’t enough. To every question, you answered “they said.”
sir/sad: … || …
-- Tiningnan ka niya. Parang gusto niyang tulungan ka. Hindi niya nagawa. || He looked at you. He seemed to want to help you. He couldn’t do it.` : `me: Hindi ko po alam. Pasensya na. || I don’t know. I’m sorry.
kap/sad: Naghintay kami nang isang linggo, {me}. || We waited a whole week, {me}.`}
lola/sad: Ako na, Kap. Babayaran ko. Hayaan n’yo na ang bata. || I’ll take it, Kap. I’ll pay for it. Leave the child alone.
-- Ibinenta ni Lola ang ref. Ang estante. Ang lumang timbangan. || Lola sold the fridge. The shelves. The old weighing scale.
-- Bukas pa rin ang bintana. Kakaunti na lang ang nakasabit. || The window is still open. There’s hardly anything hanging in it.
`)

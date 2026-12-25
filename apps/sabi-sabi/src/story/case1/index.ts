// Case 1: The Tin. The spoilers are in docs/CASES.md.
import { SUSPECTS } from '../people'
import { makeCase } from '../case'
import { CLUES, INSIGHTS, PAIRS } from './clues'
import { DAYS, SCENES } from './days'
import * as F from './finale'

export const CASE1 = makeCase({
  no: 1, title: 'Ang Lata || The Tin', pitch: 'Nawala ang pondo ng pista mula sa isang lata ng biskwit. Si Lola raw. || The fiesta money vanished from a biscuit tin. They say it was your Lola.', culprit: 'sir',
  month: 'AGOSTO || AUGUST', date: 9, lastDay: 'Bisperas na! || Fiesta eve!',
  days: DAYS, scenes: SCENES, clues: CLUES, insights: INSIGHTS, pairs: PAIRS,
  suspects: SUSPECTS, flags: [], bios: {},
  rumors: {
    tonyo: 'Si Tonyo raw, a. Hindi na ako sasakay do’n. Narinig ko lang naman. || It was Tonyo, I hear. I’m not riding with him again. It’s just something I heard.',
    jepoy: '’Yong batang naka-hoodie raw. Mahal ang cellphone. Alam na. || That kid in the hoodie, they say. Expensive phone. You do the math.',
    lovely: 'Fake daw lahat ng tinda ni Lovely. Sabi ng pinsan ng kapitbahay ko. || Everything Lovely sells is fake. My neighbor’s cousin said so.',
    sir: 'Pati si Sir Nestor daw? Hindi ako naniniwala. Pero ikinuwento ko na. || Even Sir Nestor? I don’t believe it. But I’ve already told everyone.',
  }, chat: [],
  deskTip: 'Pumili ng dalawang bakas na magkaugnay. Simulan sa sinabi ni Lovely, saka sa alam mong totoo. || Pick two clues that belong together. Start with what Lovely said, then with what you know is true.',
  visitLead: 'Bisperas na bukas. Kanino ka kakatok? || Tomorrow is fiesta eve. Whose door will you knock on?', hour: ['Alas-sais ng gabi || Six in the evening', 'Nandito na ang lahat || Everyone is here'],
  accuse: { q: 'Sino ang kumuha ng pondo? || Who took the fund?', lead: 'Nakatingin ang buong kalye. Hindi na ito mababawi. || The whole street is watching. You can’t take this back.', none: 'Hindi ko po alam || I don’t know', secret: 'Kami na po ni Lola ang magbabayad || Lola and I will pay for it' },
  proof: {
    when: { q: 'Kailan nawala ang pera? || When did the money go missing?', opts: ['Noong brownout, Biyernes ng gabi || During the brownout, on Friday night', 'Bago pa dumating ang lata kay Lola || Before the tin ever got to Lola', 'Noong Sabado, sa barangay hall || On Saturday, at the barangay hall'], right: 1 },
    how: { q: 'Paano mo nasabi? Magpakita ng isang patunay. || How do you know? Show one piece of proof.', right: ['kalansing', 'litrato', 'tape', 'cora', 'didal', 'hindi_binuksan'] },
    why: { q: 'Bakit niya ito nagawa? || Why did he do it?', right: ['text', 'sanglaan', 'tingi', 'names', 'sulat'] },
  },
  endings: {
    nang_buo: { title: 'Nang Buo || In Full', line: 'Umamin siya nang kusa. Walang naiwan sa dilim. || He confessed on his own. Nobody was left in the dark.', tone: 'good' },
    totoo: { title: 'Ang Totoo || The Truth', line: 'Nalinis ang pangalan ni Lola. May bahay na nagdilim sa dulo ng kalye. || Lola’s name was cleared. One house at the end of the street went dark.', tone: 'mid' },
    sagot: { title: 'Sagot Kita || I’ve Got You', line: 'Ikaw lang ang nakakaalam. Mabigat pala ang lihim na mabait. || Only you know. It turns out a kind secret is still heavy.', tone: 'mid' },
    mali: { title: 'Maling Akala || The Wrong Idea', line: 'Naniwala sila sa iyo. Iyon ang problema. || They believed you. That was the problem.', tone: 'sad' },
    sabi: { title: 'Sabi-Sabi Lang || Only Hearsay', line: 'Walang patunay, walang pangalan. Sabi lang ang natira. || No proof, no name. Only what people said.', tone: 'sad' },
  },
  gather: F.gather, confess: F.confess, after: F.after, exposed: F.exposed, covered: F.covered, wrong: F.wrong, weak: F.weak,
  cast: ['bebang', 'tonyo', 'sir', 'lola', 'buknoy', 'jepoy', 'marivic'],
  outro: 'Salamat sa paglalaro ng Kaso 1. May bago raw post ang Balitang Kanto: “NAWAWALA ANG GOWN NG REYNA NG PISTA.” || Thank you for playing Case 1. Balitang Kanto has a new post: “THE FIESTA QUEEN’S GOWN IS MISSING.”',
})

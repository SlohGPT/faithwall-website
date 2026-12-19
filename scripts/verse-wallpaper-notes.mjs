/**
 * The hand-written part of /wallpapers: one short note per verse (what the passage is, who it was written to, when
 * people keep it on a phone), its theme and its related verses. Read by scripts/build-verse-wallpapers.mjs.
 * Verse TEXT is never written here; the build script reads it from public/bible/kjv.
 *
 * Each note must stay different from the others and from the blog posts (the duplicate gate compares pages).
 * Keep 80 to 150 words. No price, trial or "free" wording.
 */

export const THEMES = [
  {
    id: 'trust',
    title: 'Trust and guidance',
    intro: 'Verses for a decision you cannot see the end of, or a plan that changed.',
  },
  {
    id: 'strength',
    title: 'Strength and courage',
    intro: 'Verses for a hard task, a long stretch or a day you would like to skip.',
  },
  {
    id: 'peace',
    title: 'Peace and rest',
    intro: 'Verses for worry, a worn-out week or a night that will not settle.',
  },
  {
    id: 'hope',
    title: 'Hope and new beginnings',
    intro: 'Verses for a fresh start, a hard season or the question of what comes after.',
  },
];

/**
 * Verses that already have a page of their own on the blog. The hub links to the post; no /wallpapers page exists for
 * them. `verse` is the verse shown on the card (text read from the KJV files); `gallery` is the slug of an existing
 * public/wallpapers image to reuse as the thumbnail, or null to render a thumbnail-only image with `style`.
 */
export const OWNED = [
  { label: 'Psalm 23', verse: 'Psalm 23:1', blog: 'psalm-23-wallpaper-iphone', theme: 'trust', gallery: 'psalm-23-1-navy-gold-iphone' },
  { label: 'Jeremiah 29:11', verse: 'Jeremiah 29:11', blog: 'jeremiah-29-11-wallpaper-iphone', theme: 'trust', gallery: 'jeremiah-29-11-sunrise-iphone' },
  { label: 'Philippians 4:13', verse: 'Philippians 4:13', blog: 'philippians-4-13-wallpaper-iphone', theme: 'strength', gallery: 'philippians-4-13-black-iphone' },
  { label: 'Isaiah 41:10', verse: 'Isaiah 41:10', blog: 'isaiah-41-10-wallpaper-iphone', theme: 'strength', gallery: 'isaiah-41-10-dark-gradient-iphone' },
  { label: 'Psalm 91', verse: 'Psalm 91:2', blog: 'psalm-91-wallpaper-iphone', theme: 'peace', gallery: null, style: 'navy-gold' },
];

/** Page order inside a theme on the hub: new verse pages and owned posts, as written. */
export const NOTES = [
  {
    ref: 'Proverbs 3:5-6',
    theme: 'trust',
    related: ['Romans 8:28', 'Isaiah 43:19', 'Ephesians 3:20'],
    owned: ['Jeremiah 29:11', 'Psalm 23'],
    note: 'These two verses come from a father\u2019s advice to his son in the early chapters of Proverbs, a book of wisdom that tradition links to Solomon. The advice has three parts: trust the Lord with all your heart, do not lean on your own understanding, and bring him into every part of your life. The promise at the end is that he will direct your paths. People keep it on their phone when a choice has no clear answer, such as a job offer, a move or a relationship. This page uses both verses together, because the instruction and the promise belong in one image.',
  },
  {
    ref: 'Romans 8:28',
    theme: 'trust',
    related: ['Proverbs 3:5-6', 'Romans 8:18', 'Ephesians 3:20'],
    owned: ['Jeremiah 29:11'],
    note: 'Paul wrote Romans to the Christians in Rome. This verse sits in chapter 8, which opens with no condemnation for those in Christ and speaks of the Spirit helping us in weakness and in prayer. Verse 28 says that all things work together for good to them that love God, to them who are the called according to his purpose. It does not call every event good. People keep it through a lost job, a diagnosis or a plan that fell apart, when the next step is hard to read. The two verses after it go on to describe what that purpose is.',
  },
  {
    ref: 'Ephesians 3:20',
    theme: 'trust',
    related: ['Romans 8:28', 'Isaiah 43:19', 'Proverbs 3:5-6'],
    owned: ['Jeremiah 29:11'],
    note: 'This verse closes a prayer. In Ephesians 3:14\u201319 Paul asks that the church be strengthened by the Spirit, rooted in love, and come to know the love of Christ. Then he ends with praise: God is able to do exceeding abundantly above all that we ask or think, according to the power that works in us. It is a line of worship more than a rule. People keep it when they are praying for something that looks too big, such as a sick family member, a stuck situation or a plan beyond their own means. Many read it aloud at the end of a prayer.',
  },
  {
    ref: 'Joshua 1:9',
    theme: 'strength',
    related: ['Isaiah 40:31', '2 Timothy 1:7', 'Proverbs 3:5-6'],
    owned: ['Isaiah 41:10'],
    note: 'God speaks to Joshua after the death of Moses, as Israel prepares to cross the Jordan into the land that had been promised (Joshua 1:1\u20139). Joshua now has to lead the people, and the call to be strong and of a good courage is repeated in this chapter. This verse gives the reason: the Lord your God is with you wherever you go. People put it on their phone before a move, a new job, an exam, a hospital visit, or any step that feels larger than they are. It is a command and a promise in one sentence.',
  },
  {
    ref: 'Isaiah 40:31',
    theme: 'strength',
    related: ['Joshua 1:9', '2 Timothy 1:7', 'Matthew 11:28'],
    owned: ['Philippians 4:13', 'Isaiah 41:10'],
    note: 'Isaiah 40 opens with \u201CComfort ye, comfort ye my people\u201D and is written to Israel in a discouraging season. Near the end, the prophet asks why Jacob says that his way is hidden from the Lord. This verse is the answer: those who wait upon the Lord renew their strength, mount up with wings as eagles, run and are not weary, walk and do not faint. \u201CWait\u201D here carries the sense of hoping and trusting, not only standing still. People keep it for tiring seasons: long shifts, caring for someone, training or recovery.',
  },
  {
    ref: '2 Timothy 1:7',
    theme: 'strength',
    related: ['Joshua 1:9', 'Isaiah 40:31', 'Philippians 4:6-7'],
    owned: ['Isaiah 41:10'],
    note: 'Paul wrote this letter to Timothy, his younger co-worker, near the end of his life, and he wrote it from prison. He reminds Timothy to stir up the gift God gave him and not to be ashamed. Verse 7 says that God has not given us the spirit of fear, but of power, and of love, and of a sound mind. The word the KJV renders as fear means timidity or cowardice, the kind that holds a person back. People keep it for stage fright, a hard conversation, or the first weeks of a new job or school year.',
  },
  {
    ref: 'Matthew 11:28',
    theme: 'peace',
    related: ['Psalm 46:10', '1 Peter 5:7', 'Philippians 4:6-7'],
    owned: ['Psalm 23'],
    note: 'Jesus says this in Matthew 11, after he has spoken sharply to towns that saw his miracles and did not change, and after he has thanked the Father for revealing things to the humble. Then comes the invitation: come unto me, all ye that labour and are heavy laden, and I will give you rest. The next two verses add the picture of a yoke that is easy and a burden that is light. People keep this verse for worn-out weeks, for burnout and grief, or for any day the list wins. The first word of the verse is \u201Ccome\u201D.',
  },
  {
    ref: 'Psalm 46:10',
    theme: 'peace',
    related: ['Matthew 11:28', '1 Peter 5:7', 'Philippians 4:6-7'],
    owned: ['Psalm 91'],
    note: 'Psalm 46 is a song written \u201Cfor the sons of Korah\u201D. It begins with God as a refuge and strength, a very present help in trouble, and then describes the earth shaking, mountains falling into the sea and nations in uproar. Verse 10 is God speaking in the middle of that noise: be still, and know that I am God. The phrase can also be read as stop striving and let go. Because it is short, people use it on anxious nights, before a hard meeting, or as a cue to pause between tasks.',
  },
  {
    ref: '1 Peter 5:7',
    theme: 'peace',
    related: ['Philippians 4:6-7', 'Matthew 11:28', 'Psalm 46:10'],
    owned: ['Psalm 91'],
    note: 'Peter writes to Christians scattered across several regions who were under pressure for their faith. In chapter 5 he tells the elders how to lead and tells everyone to humble themselves under the mighty hand of God. Verse 7 follows from that: casting all your care upon him, for he careth for you. The reason is in the same sentence. People keep it on the lock screen when worry shows up, since the phone is where a lot of worry starts, from messages, news and bank apps. Seeing the verse there is a prompt to hand the thing over.',
  },
  {
    ref: 'Philippians 4:6-7',
    theme: 'peace',
    related: ['1 Peter 5:7', 'Psalm 46:10', 'Matthew 11:28'],
    owned: ['Philippians 4:13'],
    note: 'Paul wrote Philippians from prison to a church that had supported him. Near the end he tells them to be careful for nothing, which in the KJV means anxious for nothing, and to make their requests known to God in prayer with thanksgiving. The result he names is the peace of God, which passeth all understanding, guarding their hearts and minds through Christ Jesus. Two verses are used here because the instruction and the promise belong together. People keep them for waiting rooms, money worries and long days.',
  },
  {
    ref: 'John 3:16',
    theme: 'hope',
    related: ['2 Corinthians 5:17', 'Romans 8:28', 'Romans 8:18'],
    owned: ['Psalm 23'],
    note: 'This verse comes in the night conversation between Jesus and Nicodemus, a Pharisee and a member of the Jewish council who came to him with questions (John 3:1\u201321). Jesus has just spoken about being born again and about the Son of man being lifted up, and this verse says why. It is among the best-known verses in the Bible and short enough to take in at a glance. People keep it on the lock screen as a one-sentence statement of the gospel, or so it is in front of them when someone asks what they believe.',
  },
  {
    ref: 'Romans 12:2',
    theme: 'hope',
    related: ['2 Corinthians 5:17', 'Isaiah 43:19', 'Proverbs 3:5-6'],
    owned: ['Jeremiah 29:11'],
    note: 'In Romans 12 Paul turns from explaining the gospel to living it out. He first asks believers to offer themselves to God, and then gives this verse: do not be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, and acceptable, and perfect will of God. \u201CProve\u201D means to test and recognise. People keep it as a check against drifting along with every feed and headline, and while they work out which way to go. Its second half is about change from the inside.',
  },
  {
    ref: '2 Corinthians 5:17',
    theme: 'hope',
    related: ['Isaiah 43:19', 'Romans 12:2', 'John 3:16'],
    owned: ['Jeremiah 29:11'],
    note: 'Paul wrote 2 Corinthians to a church he knew well and had to correct more than once. In chapter 5 he says that he no longer sizes people up by outward appearance, but by what Christ has done. The verse then says that if any man be in Christ, he is a new creature: old things are passed away, and all things are become new. People choose it for a fresh start after a hard year, a loss or a change of life, and some pick it for a baptism day or the first day of a new year. It is about who a person is in Christ.',
  },
  {
    ref: 'Isaiah 43:19',
    theme: 'hope',
    related: ['2 Corinthians 5:17', 'Romans 12:2', 'Romans 8:28'],
    owned: ['Jeremiah 29:11'],
    note: 'God speaks through Isaiah to Israel facing exile in Babylon, and starts by recalling the way through the sea at the Exodus. Then comes the turn: the people are not to dwell on former things, because God is about to do something new, and he promises a road through the wilderness and rivers in dry country. It is a promise made to people who could not yet see a way forward. Readers keep it for a change of season, such as a move, a new career, recovery, or a wait that has not ended. The wilderness and the road through it are named in the same sentence.',
  },
  {
    ref: 'Romans 8:18',
    theme: 'hope',
    related: ['Romans 8:28', 'Ephesians 3:20', 'Isaiah 40:31'],
    owned: ['Jeremiah 29:11'],
    note: 'Paul writes that the sufferings of this present time are not worthy to be compared with the glory which shall be revealed in us. He is not making light of pain. The verses around it speak of creation groaning and of waiting for the redemption of the body, and Paul himself had been beaten, jailed and shipwrecked. People keep this verse close during illness, grief or a long season of hardship. It looks ahead without denying the present. It stands ten verses before the better-known Romans 8:28.',
  },
];

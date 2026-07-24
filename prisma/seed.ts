import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Clean existing data
  await prisma.notification.deleteMany({});
  await prisma.like.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.chatMember.deleteMany({});
  await prisma.chat.deleteMany({});
  await prisma.follows.deleteMany({});
  await prisma.tweet.deleteMany({});

  const fakeUsers = [
    { name: 'mansee', displayName: 'Mansi', pass: 'mansee@2026', bio: 'living life 1 day at a time. music n coffee r my therapy. dnt dm if u dont knw me.' },
    { name: 'rashberries', displayName: 'Rashi', pass: 'rashiRules1', bio: 'always tired bt always ready 4 a plan. planning things is my actual job nw.' },
    { name: 'bunnyverse', displayName: 'Rudra', pass: 'rudraVit123', bio: 'just surviving engineering. if i dont reply i am probably sleeping.' },
    { name: 'adiirl', displayName: 'Aditya', pass: 'adiKotak99', bio: 'nt thr yet bt getting thr. football n cars. taken by the most annoying girl.' },
    { name: 'ashmeoutside', displayName: 'Ashiti Kotak', pass: 'ashitiBae22', bio: 'i spk facts only. if u cant handle it thats ur problem. adi is mine.' },
    { name: 'gaurzilla', displayName: 'Gaurav', pass: 'gauravGta1', bio: 'fitness freak n occasional coder. gta wrk hard to play hard.' },
    { name: 'coffeeandkaran', displayName: 'Rahul', pass: 'rahulBtr44', bio: 'karan stole my username idea bt i am the original. film buff.' },
    { name: 'coffeewithrahul', displayName: 'Karan', pass: 'karanBtr55', bio: 'btr version of rahul. i actually like coffee unlike him.' },
    { name: 'krutified', displayName: 'Kruti', pass: 'krutiVit88', bio: 'designing things n overthinking everything. aesthetic is a lifestyle.' },
    { name: 'fallasleepsid', displayName: 'Siddharth', pass: 'sidSleeps00', bio: 'sleep schedule is a myth. professional procrastinator.' },
  ];

  console.log('Creating users...');
  const users: Record<string, string> = {};
  
  for (const u of fakeUsers) {
    const passwordHash = await bcrypt.hash(u.pass, 10);
    const user = await prisma.user.upsert({
      where: { name: u.name },
      update: { password: passwordHash, bio: u.bio },
      create: {
        name: u.name,
        password: passwordHash,
        image: `https://ui-avatars.com/api/?name=${u.displayName.replace(' ', '+')}&background=random`,
        bio: u.bio
      }
    });
    users[u.name] = user.id;
  }

  const baseTime = new Date('2026-07-23T19:30:00.000Z'); // July 24 1:00 AM IST

  // Helpers
  const createFollow = async (follower: string, following: string, minutes: number) => {
    const time = new Date(baseTime.getTime() + minutes * 60000);
    await prisma.follows.upsert({
      where: { followerId_followingId: { followerId: users[follower], followingId: users[following] } },
      update: {}, create: { followerId: users[follower], followingId: users[following] }
    });
    // Create notif
    await prisma.notification.create({
      data: { type: 'FOLLOW', userId: users[following], actorId: users[follower], createdAt: time }
    });
  };

  const createTweet = async (author: string, content: string, minutesOffset: number, parentId?: number) => {
    const time = new Date(baseTime.getTime() + minutesOffset * 60000);
    const t = await prisma.tweet.create({
      data: { content, authorId: users[author], createdAt: time, parentId }
    });
    if (parentId) {
      const parent = await prisma.tweet.findUnique({ where: { id: parentId } });
      if (parent && parent.authorId !== users[author]) {
        await prisma.notification.create({
          data: { type: 'REPLY', userId: parent.authorId, actorId: users[author], tweetId: t.id, createdAt: time }
        });
      }
    }
    return t;
  };

  const createLike = async (user: string, tweetId: number, minutes: number) => {
    const time = new Date(baseTime.getTime() + minutes * 60000);
    const tweet = await prisma.tweet.findUnique({ where: { id: tweetId } });
    if (!tweet) return;
    try {
      await prisma.like.create({
        data: { userId: users[user], tweetId, createdAt: time }
      });
      if (tweet.authorId !== users[user]) {
        await prisma.notification.create({
          data: { type: 'LIKE', userId: tweet.authorId, actorId: users[user], tweetId, createdAt: time }
        });
      }
    } catch (e) { /* ignore duplicate likes */ }
  };

  const createRetweet = async (user: string, tweetId: number, minutes: number) => {
    const time = new Date(baseTime.getTime() + minutes * 60000);
    const tweet = await prisma.tweet.findUnique({ where: { id: tweetId } });
    if (!tweet) return;
    const rt = await prisma.tweet.create({
      data: { content: tweet.content, authorId: users[user], createdAt: time, originalTweetId: tweetId }
    });
    if (tweet.authorId !== users[user]) {
      await prisma.notification.create({
        data: { type: 'RETWEET', userId: tweet.authorId, actorId: users[user], tweetId: rt.id, createdAt: time }
      });
    }
  };

  console.log('Seeding Follows...');
  // Rudra, Rashi, Mansi follow each other
  const trio = ['bunnyverse', 'rashberries', 'mansee'];
  for (const follower of trio) {
    for (const following of trio) {
      if (follower !== following) await createFollow(follower, following, 0);
    }
  }
  // Aditya & Ashiti
  await createFollow('adiirl', 'ashmeoutside', 1);
  await createFollow('ashmeoutside', 'adiirl', 1);
  // Rudra follows Aditya & Ashiti and vice versa
  for (const friend of ['adiirl', 'ashmeoutside']) {
    await createFollow('bunnyverse', friend, 2);
    await createFollow(friend, 'bunnyverse', 2);
  }
  // Others
  const others = ['gaurzilla', 'coffeeandkaran', 'coffeewithrahul', 'krutified', 'fallasleepsid'];
  for (const person of others) {
    await createFollow(person, 'bunnyverse', 3);
    await createFollow('bunnyverse', person, 4); // Rudra follows back
    await createFollow(person, 'mansee', 5);
    await createFollow(person, 'rashberries', 5);
  }
  // Specific requested follows for Rudra
  await createFollow('mansee', 'coffeeandkaran', 6);
  await createFollow('coffeeandkaran', 'ashmeoutside', 6);

  console.log('Seeding Tweets - Part 1: Arrivals');
  const arr1 = await createTweet('mansee', 'finally made an account on this wat is going on here', 0);
  const arr2 = await createTweet('rashberries', 'testing 1 2 3 is anyone here yet', 1);
  const arr3 = await createTweet('bunnyverse', 'hello world i hv arrived', 2);
  const arr4 = await createTweet('adiirl', 'whts this app nw gta learn another ui', 3);
  const arr5 = await createTweet('ashmeoutside', 'adiirl dragged me here sm body help', 4);
  const arr6 = await createTweet('gaurzilla', 'time to post gym updates here nw', 5);
  const arr7 = await createTweet('coffeeandkaran', 'reserved this username before karan cld get it', 6);
  const arr8 = await createTweet('coffeewithrahul', 'rahul u r actually so annoying fr doing that', 7);
  const arr9 = await createTweet('krutified', 'interface is nt bad actually v clean', 8);
  const arr10 = await createTweet('fallasleepsid', 'i wld b sleeping right nw bt i signed up fr this', 9);

  console.log('Seeding Tweets - Part 2: Day catchup & Nostalgia');
  const d1 = await createTweet('rashberries', 'how was everyones day today mine was v long n boring', 10);
  const d2 = await createTweet('mansee', 'my day b cm btr when i finally had coffee bt wrk was terrible', 11, d1.id);
  const d3 = await createTweet('bunnyverse', 'dint do much just existed tbh', 12, d1.id);
  const d4 = await createTweet('krutified', 'same here just overthinking smwhr in my room', 13, d1.id);
  
  // Rudra drops lyrics
  const n1 = await createTweet('bunnyverse', 'Tere bin main yun kaise jiya... Kaise jiya tere bin', 15);
  
  const n2 = await createTweet('rashberries', 'omg Bas Ek Pal. the nostalgia is hitting hard right nw', 16, n1.id);
  const n3 = await createTweet('mansee', 'bro i used 2 listen to this on loop. my old crush loved this song n thats y i discover it', 17, n1.id);
  const n4 = await createTweet('adiirl', 'dnt even spk abt old crushes mansi, ashiti vil kill me if i understnd wat u mean', 18, n3.id);
  const n5 = await createTweet('ashmeoutside', 'excuse me wat is that supposed to mean aditya', 19, n4.id);
  
  // Transition to Ajab Prem
  const n6 = await createTweet('coffeeandkaran', 'if we r talking nostalgia wat abt Tu Jaane Na. atif aslam peaking thr', 20);
  const n7 = await createTweet('bunnyverse', 'bro tu jaane na and tera hone laga hoon on 9XM music channel all day long', 21, n6.id);
  const n8 = await createTweet('mansee', 'i gta admit sitting in front of tv waiting fr tera hone laga hoon to sho up was my whole childhood', 22, n6.id);
  
  const n9 = await createTweet('gaurzilla', 'bro dat whole Ajab Prem Ki Ghazab Kahani movie is top tier char acting', 24);
  const n10 = await createTweet('coffeewithrahul', 'literally 1 of the btr movies we had. nthin beats the comedy in that', 25, n9.id);
  const n11 = await createTweet('fallasleepsid', 'i wld stay awake just to watch it tbh', 26, n9.id);
  const n12 = await createTweet('krutified', 'the aesthetic of that movie was actually so good 4 its time', 27, n9.id);
  const n13 = await createTweet('ashmeoutside', 'it is literally my fav movie aditya knws i force him to watch it', 28, n9.id);
  const n14 = await createTweet('adiirl', 'can confirm she has made me watch it 4 mnt,s straight', 29, n13.id);
  
  const n15 = await createTweet('rashberries', 'y dnt we just watch it again nite or friday nite?', 30, n9.id);
  const n16 = await createTweet('bunnyverse', 'this thread is getting too long nw. lets create a groupchat n talk thr abt the plan', 31, n15.id);

  console.log('Seeding random likes and retweets...');
  const allTweets = [arr1, arr2, arr3, arr4, arr5, arr6, arr7, arr8, arr9, arr10, d1, d2, d3, d4, n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, n12, n13, n14, n15, n16];
  const allUsers = Object.keys(users);
  
  for (const tweet of allTweets) {
    // 2 to 7 random likes per tweet
    const numLikes = Math.floor(Math.random() * 6) + 2;
    const shuffled = [...allUsers].sort(() => 0.5 - Math.random());
    for (let i = 0; i < numLikes; i++) {
      await createLike(shuffled[i], tweet.id, 32 + i);
    }
    
    // 0 to 2 retweets
    const numRt = Math.floor(Math.random() * 3);
    const shuffledRt = [...allUsers].sort(() => 0.5 - Math.random());
    for (let i = 0; i < numRt; i++) {
      if (shuffledRt[i] !== tweet.authorId) {
        await createRetweet(shuffledRt[i], tweet.id, 35 + i);
      }
    }
  }

  // Ensure Rudra has the specific notifications requested
  // "Rahul liked your tweet"
  await createLike('coffeeandkaran', n1.id, 38);
  // "Aditya replied" -> already happened above
  // "Ashiti retweeted"
  await createRetweet('ashmeoutside', n1.id, 39);

  console.log('Creating group chat...');
  const chat = await prisma.chat.create({
    data: { name: 'Kon Prem Ki Konsi Kahani', isGroup: true, createdAt: new Date(baseTime.getTime() + 40 * 60000) }
  });

  for (const member of allUsers) {
    await prisma.chatMember.create({ data: { chatId: chat.id, userId: users[member] } });
  }

  const createMsg = async (author: string, content: string, minutesOffset: number) => {
    const time = new Date(baseTime.getTime() + minutesOffset * 60000);
    await prisma.message.create({
      data: { content, senderId: users[author], chatId: chat.id, createdAt: time }
    });
  };

  // Group chat Part 3
  await createMsg('bunnyverse', 'so we r definitely watching ajab prem ki ghazab kahani right', 41);
  await createMsg('rashberries', 'yes friday nite plan at my place who is coming', 42);
  
  await createMsg('coffeewithrahul', 'i gta wrk late friday so i cant make it', 43);
  await createMsg('fallasleepsid', 'i vil probably b asleep by 10 so count me out', 44);
  await createMsg('krutified', 'im out too gta finish a project', 45);
  await createMsg('gaurzilla', 'gym nite fr me sorry guys', 46);
  
  await createMsg('mansee', 'okay so its just us then. rudra rashi me rahul adi n ashiti', 47);
  await createMsg('coffeeandkaran', 'im in', 48);
  
  await createMsg('adiirl', 'we r in bt ashiti y did u nt reply to my text earlier', 49);
  await createMsg('ashmeoutside', 'because u were being annoying abt the song aditya wat do u expect', 50);
  await createMsg('adiirl', 'i just said tu jaane na is btr than tera hone laga hoon thats a fact', 51);
  await createMsg('ashmeoutside', 'u hv literally zero taste i cant believe i date u', 52);
  
  await createMsg('rashberries', 'guys pls dnt fight in here u r ruining the vibe', 53);
  await createMsg('bunnyverse', 'let them b rashi they love to argue in groups just to annoy us', 54);
  
  await createMsg('adiirl', 'anyway ashiti u r bringing snacks right', 55);
  await createMsg('ashmeoutside', 'y wld i bring snacks u gta pay fr it', 56);
  await createMsg('mansee', 'i vil just buy the snacks myself u both r hopeless', 57);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

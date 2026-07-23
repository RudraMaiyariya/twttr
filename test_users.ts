import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for thorough end-to-end testing...');

  // 1. Create 5 test users
  const usernames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
  const users = [];

  const password = await bcrypt.hash('password123', 10);

  for (const name of usernames) {
    let user = await prisma.user.findUnique({ where: { name } });
    if (!user) {
      user = await prisma.user.create({
        data: { name, password }
      });
      console.log(`Created user: ${user.name}`);
    }
    users.push(user);
  }

  // 2. Create Follows (Everyone follows Alice, Alice follows Bob, Charlie, and Diana)
  console.log('🤝 Setting up follows...');
  for (let i = 1; i < users.length; i++) {
    await prisma.follows.upsert({
      where: { followerId_followingId: { followerId: users[i].id, followingId: users[0].id } },
      create: { followerId: users[i].id, followingId: users[0].id },
      update: {}
    });
  }
  await prisma.follows.upsert({
    where: { followerId_followingId: { followerId: users[0].id, followingId: users[1].id } },
    create: { followerId: users[0].id, followingId: users[1].id },
    update: {}
  });
  await prisma.follows.upsert({
    where: { followerId_followingId: { followerId: users[0].id, followingId: users[2].id } },
    create: { followerId: users[0].id, followingId: users[2].id },
    update: {}
  });

  // 3. Create Original Tweets
  console.log('✍️ Creating tweets...');
  const tweet1 = await prisma.tweet.create({
    data: { content: "Hello world! This is my first tweet on the new twttr!", authorId: users[0].id }
  });
  const tweet2 = await prisma.tweet.create({
    data: { content: "Just had a great coffee ☕️", authorId: users[1].id }
  });
  const tweet3 = await prisma.tweet.create({
    data: { content: "Anyone want to join a group chat?", authorId: users[2].id }
  });

  // 4. Create Replies
  console.log('💬 Creating replies...');
  await prisma.tweet.create({
    data: { content: "Welcome to twttr Alice!", authorId: users[1].id, parentId: tweet1.id }
  });
  await prisma.tweet.create({
    data: { content: "I am in!", authorId: users[0].id, parentId: tweet3.id }
  });

  // 5. Create Likes
  console.log('❤️ Creating likes...');
  await prisma.like.create({
    data: { userId: users[1].id, tweetId: tweet1.id }
  }).catch(() => {}); // catch unique constraint errors if re-run

  // 6. Create Retweets
  console.log('🔁 Creating retweets...');
  await prisma.tweet.create({
    data: { content: tweet2.content, authorId: users[3].id, originalTweetId: tweet2.id }
  });

  // 7. Create Group Chat
  console.log('📩 Creating Group Chat...');
  const chatMembers = [users[0].id, users[1].id, users[2].id]; // Alice, Bob, Charlie
  const groupChat = await prisma.chat.create({
    data: {
      name: "The Original Three",
      isGroup: true,
      members: {
        create: chatMembers.map(id => ({ userId: id }))
      }
    }
  });

  // 8. Add Messages
  console.log('✉️ Adding messages to Group Chat...');
  await prisma.message.create({
    data: { content: "Hey guys, glad we could get this group chat going!", senderId: users[0].id, chatId: groupChat.id }
  });
  await prisma.message.create({
    data: { content: "It's awesome! Testing testing...", senderId: users[1].id, chatId: groupChat.id }
  });
  await prisma.message.create({
    data: { content: "Hello from Charlie!", senderId: users[2].id, chatId: groupChat.id }
  });

  console.log('✅ Seeding complete! Database is now populated with rich test data.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

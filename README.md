# twttr

Welcome to twttr! This is a minimal, chronological social media feed built with Next.js and Tailwind CSS. 

## What is this?
This project is a throwback to the early days of microblogging around 2011. The goal is simple: a strict 140-character limit and a purely chronological feed. No algorithms, no distractions, just straight to the point updates from the people you follow.

## Why did I build it?
I wanted to create a platform that focuses purely on text-based communication without the noise of modern algorithmic feeds. This serves as both a functional social platform and a technical demonstration of modern full-stack web development using the Next.js App Router and Prisma.

## Screenshots
*(Screenshot of the feed goes here)*

## Features
- **Chronological Feed**: See tweets exactly as they happen.
- **140-Character Limit**: Enforced strict character limits for concise thoughts.
- **Instant Updates**: Next.js Server Actions provide seamless UI updates without page reloads.
- **Database Integration**: Fully persistent tweets stored in a relational database.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **UI/Styling**: React 19 & Tailwind CSS
- **Database**: SQLite (Local) / Ready for PostgreSQL (Production)
- **ORM**: Prisma
- **Language**: TypeScript

## Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Initialize the database:
   ```bash
   npm install prisma @prisma/client
   npx prisma db push
   ```

## Usage

Start the development server:
```bash
npm run dev
```
Open your browser and head over to `http://localhost:3000`. You can immediately start typing and posting tweets to your local feed.

## Roadmap
- [x] Phase 1: Core UI and Layout (Sidebars, TweetBox)
- [x] Phase 2: Database Integration (Prisma + SQLite)
- [ ] Phase 3: User Authentication (Login/Signup)
- [ ] Phase 4: Interactions (Liking and Retweeting)
- [ ] Phase 5: Cloud Deployment (Vercel + Postgres)

## License
MIT License - free to use, modify, and distribute.

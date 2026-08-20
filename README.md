# The Subreddit Vibe Check

A polished Reddit sentiment dashboard built for the Full Stack Developer Internship assignment.

The application analyzes the latest **50 Hot posts** from a public subreddit and presents the overall community vibe through sentiment analysis, statistics, filters, sorting, and a clean professional dashboard.

## Live Demo

**https://www.reddit.com/r/vibecheck50_dev/?playtest=vibecheck50**

## How to View the Project

1. Open the Live Demo link.
2. Click **"Tap to Start"**.
3. Enter a public subreddit such as:
   - `technology`
   - `gaming`
   - `science`
   - `AskReddit`
4. Click **Analyze Vibe**.
5. Enable **Full Screen** for the best experience.
6. Explore the sentiment dashboard and the analyzed Reddit posts.

## Features

- Fetches up to 50 Hot posts from a selected subreddit
- Client-side sentiment analysis
- Positive, Neutral, and Negative classification
- Average sentiment score
- Sentiment distribution
- Reddit score and comment statistics
- Author and timestamp information
- Search posts by title
- Filter by sentiment
- Sort by score, comments, or sentiment
- Direct links to Reddit posts
- Light/Dark mode
- Responsive professional UI
- Error handling for unavailable or restricted subreddits

## Tech Stack

- React
- TypeScript
- Devvit Web
- Reddit API
- Client-side Sentiment Analysis
- Vite
- CSS
- Git & GitHub

## Architecture

```text
User
  ↓
React + TypeScript UI
  ↓
Devvit Server
  ↓
Reddit API
  ↓
50 Hot Posts
  ↓
Client-side Sentiment Analysis
  ↓
Vibe Dashboard

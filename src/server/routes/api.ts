import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';

export const api = new Hono();

api.get('/vibe', async (c) => {
  const subreddit = (c.req.query('subreddit') || '')
    .replace(/^\/?r\//i, '')
    .trim();

  if (!subreddit) {
    return c.json({
      status: 'error',
      message: 'Please enter a subreddit name.',
    }, 400);
  }

  if (!/^[A-Za-z0-9_]+$/.test(subreddit)) {
    return c.json({
      status: 'error',
      message: 'Invalid subreddit name.',
    }, 400);
  }

  try {
    const posts = await reddit.getHotPosts({
      subredditName: subreddit,
      limit: 50,
      pageSize: 50,
    }).all();

    const result = posts.slice(0, 50).map((post, index) => ({
      rank: index + 1,
      id: post.id,
      title: post.title,
      author: post.authorName || '[deleted]',
      score: post.score || 0,
      comments: post.numberOfComments || 0,
      createdAt: post.createdAt instanceof Date
        ? post.createdAt.toISOString()
        : String(post.createdAt),
      permalink: post.permalink || '',
    }));

    return c.json({
      status: 'success',
      subreddit,
      posts: result,
    });
  } catch (error) {
    console.error('Vibe API error:', error);

    return c.json({
      status: 'error',
      message: error instanceof Error
        ? error.message
        : 'Unable to read this subreddit.',
    }, 500);
  }
});
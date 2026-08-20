import './index.css';

import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Sentiment from 'sentiment';

type RedditPost = {
  rank: number;
  id: string;
  title: string;
  author: string;
  score: number;
  comments: number;
  createdAt: string;
  permalink: string;
};

type AnalyzedPost = RedditPost & {
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore: number;
};

type ApiResponse = {
  status: 'success' | 'error';
  subreddit?: string;
  posts?: RedditPost[];
  message?: string;
};

const analyzer = new Sentiment();

function analyzeTitle(title: string) {
  const result = analyzer.analyze(title);

  const normalized = Math.max(
    -1,
    Math.min(
      1,
      result.score / Math.max(3, Math.sqrt(title.length) * 1.5)
    )
  );

  let sentiment: 'Positive' | 'Neutral' | 'Negative' = 'Neutral';

  if (normalized > 0.12) sentiment = 'Positive';
  if (normalized < -0.12) sentiment = 'Negative';

  return {
    sentiment,
    sentimentScore: normalized,
  };
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value || 0);
}

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return '';
  }
}

export const App = () => {
  const [subreddit, setSubreddit] = useState('technology');
  const [posts, setPosts] = useState<AnalyzedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('rank');
  const [dark, setDark] = useState(false);

  const analyzeVibe = async (value = subreddit) => {
    const clean = value
      .trim()
      .replace(/^\/?r\//i, '');

    if (!clean) {
      setMessage('Please enter a subreddit name.');
      return;
    }

    setLoading(true);
    setMessage('');
    setPosts([]);

    try {
      const response = await fetch(
        `/api/vibe?subreddit=${encodeURIComponent(clean)}`
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || data.status === 'error') {
        throw new Error(
          data.message ||
          'This subreddit could not be read.'
        );
      }

      const analyzed = (data.posts || []).map((post) => ({
        ...post,
        ...analyzeTitle(post.title),
      }));

      setSubreddit(clean);
      setPosts(analyzed);

      if (!analyzed.length) {
        setMessage(
          'No Hot posts were returned. Please try another public subreddit.'
        );
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to analyze this subreddit.'
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const positive = posts.filter(
      (p) => p.sentiment === 'Positive'
    ).length;

    const neutral = posts.filter(
      (p) => p.sentiment === 'Neutral'
    ).length;

    const negative = posts.filter(
      (p) => p.sentiment === 'Negative'
    ).length;

    const average = posts.length
      ? posts.reduce((sum, p) => sum + p.sentimentScore, 0) /
        posts.length
      : 0;

    const comments = posts.reduce(
      (sum, p) => sum + p.comments,
      0
    );

    const topPost = [...posts].sort(
      (a, b) => b.score - a.score
    )[0];

    const strongest =
      [
        ['Positive', positive],
        ['Neutral', neutral],
        ['Negative', negative],
      ].sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0] ||
      'Neutral';

    return {
      positive,
      neutral,
      negative,
      average,
      comments,
      topPost,
      strongest,
    };
  }, [posts]);

  const visiblePosts = useMemo(() => {
    let result = [...posts];

    if (filter !== 'All') {
      result = result.filter(
        (post) => post.sentiment === filter
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter((post) =>
        post.title.toLowerCase().includes(query)
      );
    }

    if (sort === 'score') {
      result.sort((a, b) => b.score - a.score);
    }

    if (sort === 'comments') {
      result.sort((a, b) => b.comments - a.comments);
    }

    if (sort === 'sentiment') {
      result.sort(
        (a, b) => b.sentimentScore - a.sentimentScore
      );
    }

    return result;
  }, [posts, filter, search, sort]);

  const percentage = (value: number) =>
    posts.length
      ? Math.round((value / posts.length) * 100)
      : 0;

  const headline =
    stats.strongest === 'Positive'
      ? 'A positive current runs through the feed.'
      : stats.strongest === 'Negative'
        ? 'A critical current runs through the feed.'
        : 'A measured current runs through the feed.';

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <strong>The Subreddit Vibe Check</strong>
            <span>Reddit sentiment intelligence</span>
          </div>
        </div>

        
      </header>

      <main>
        <section className="hero">
          <span className="eyebrow">
            REDDIT / HOT FEED / SENTIMENT
          </span>

          <h1>
            What’s the vibe
            <br />
            on Reddit?
          </h1>

          <p className="hero-copy">
            Analyze the mood behind the hottest conversations.
            Enter a public subreddit and discover the sentiment
            behind its top 50 Hot post titles.
          </p>

          <form
            className="search-box"
            onSubmit={(event) => {
              event.preventDefault();
              analyzeVibe();
            }}
          >
            <input
              value={subreddit}
              onChange={(event) =>
                setSubreddit(event.target.value)
              }
              placeholder="Enter subreddit — e.g. technology"
            />

            <button
              className="analyze-button"
              disabled={loading}
            >
              {loading ? 'Analyzing…' : 'Analyze Vibe'}
            </button>
          </form>

          <div className="quick-links">
            {['technology', 'gaming', 'AskReddit', 'science'].map(
              (name) => (
                <button
                  key={name}
                  onClick={() => {
                    setSubreddit(name);
                    analyzeVibe(name);
                  }}
                >
                  r/{name}
                </button>
              )
            )}
          </div>

          {message && (
            <div className="message">
              {message}
            </div>
          )}
        </section>

        {posts.length > 0 && (
          <section className="dashboard">
            <div className="section-heading">
              <div>
                <span className="eyebrow">VIBE REPORT</span>
                <h2>r/{subreddit}</h2>
              </div>

              <p>
                Based on the titles of the first{' '}
                {posts.length} Hot posts returned by Reddit.
              </p>
            </div>

            <div className="metrics">
              <Metric
                label="Total posts"
                value={posts.length}
                note="Analyzed titles"
              />

              <Metric
                label="Positive"
                value={stats.positive}
                note={`${percentage(stats.positive)}% of titles`}
              />

              <Metric
                label="Neutral"
                value={stats.neutral}
                note={`${percentage(stats.neutral)}% of titles`}
              />

              <Metric
                label="Negative"
                value={stats.negative}
                note={`${percentage(stats.negative)}% of titles`}
              />

              <Metric
                label="Average sentiment"
                value={`${stats.average >= 0 ? '+' : ''}${stats.average.toFixed(2)}`}
                note="Normalized score"
              />
            </div>

            <div className="analysis-grid">
              <div className="panel sentiment-panel">
                <span className="eyebrow">DISTRIBUTION</span>
                <h3>Sentiment mix</h3>

                <div
                  className="donut"
                  style={{
                    background: `conic-gradient(
                      var(--positive) 0 ${percentage(stats.positive)}%,
                      var(--neutral) ${percentage(stats.positive)}% ${percentage(stats.positive + stats.neutral)}%,
                      var(--negative) ${percentage(stats.positive + stats.neutral)}% 100%
                    )`,
                  }}
                >
                  <div className="donut-center">
                    <strong>{posts.length}</strong>
                    <span>posts</span>
                  </div>
                </div>

                <div className="legend">
                  <Legend
                    label="Positive"
                    value={stats.positive}
                    className="positive"
                  />
                  <Legend
                    label="Neutral"
                    value={stats.neutral}
                    className="neutral"
                  />
                  <Legend
                    label="Negative"
                    value={stats.negative}
                    className="negative"
                  />
                </div>
              </div>

              <div className="panel verdict">
                <span className="eyebrow">THE VERDICT</span>
                <h3>{headline}</h3>

                <p>
                  {percentage(
                    stats[
                      stats.strongest.toLowerCase() as
                        | 'positive'
                        | 'neutral'
                        | 'negative'
                    ]
                  )}
                  % of analyzed titles lean{' '}
                  {stats.strongest.toLowerCase()}.
                  The average sentiment is{' '}
                  {stats.average >= 0 ? '+' : ''}
                  {stats.average.toFixed(2)} on a normalized
                  −1 to +1 scale.
                </p>

                <div className="verdict-meta">
                  <div>
                    <span>Strongest mood</span>
                    <strong>{stats.strongest}</strong>
                  </div>

                  <div>
                    <span>Top score</span>
                    <strong>
                      {formatNumber(stats.topPost?.score || 0)}
                    </strong>
                  </div>

                  <div>
                    <span>Total comments</span>
                    <strong>
                      {formatNumber(stats.comments)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel posts-panel">
              <div className="posts-header">
                <div>
                  <span className="eyebrow">
                    THE CONVERSATION
                  </span>
                  <h3>Hot posts</h3>
                </div>
              </div>

              <div className="toolbar">
                <div className="filters">
                  {[
                    'All',
                    'Positive',
                    'Neutral',
                    'Negative',
                  ].map((item) => (
                    <button
                      key={item}
                      className={
                        filter === item ? 'active' : ''
                      }
                      onClick={() => setFilter(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="controls">
                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search titles…"
                  />

                  <select
                    value={sort}
                    onChange={(event) =>
                      setSort(event.target.value)
                    }
                  >
                    <option value="rank">
                      Original order
                    </option>
                    <option value="score">
                      Reddit score
                    </option>
                    <option value="comments">
                      Comments
                    </option>
                    <option value="sentiment">
                      Sentiment
                    </option>
                  </select>
                </div>
              </div>

              <div className="posts">
                {visiblePosts.map((post) => (
                  <article className="post" key={post.id}>
                    <div className="rank">
                      {String(post.rank).padStart(2, '0')}
                    </div>

                    <div className="post-content">
                      <h4>{post.title}</h4>

                      <div className="post-meta">
                        <span>
                          u/{post.author}
                        </span>
                        <span>
                          ↑ {formatNumber(post.score)}
                        </span>
                        <span>
                          💬 {formatNumber(post.comments)}
                        </span>
                        <span>
                          {formatDate(post.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="post-side">
                      <span
                        className={`badge ${post.sentiment.toLowerCase()}`}
                      >
                        {post.sentiment}
                      </span>

                      <small>
                        Sentiment{' '}
                        {post.sentimentScore >= 0
                          ? '+'
                          : ''}
                        {post.sentimentScore.toFixed(2)}
                      </small>

                      <a
                        href={`https://www.reddit.com${post.permalink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open on Reddit ↗
                      </a>
                    </div>
                  </article>
                ))}

                {!visiblePosts.length && (
                  <div className="empty">
                    No posts match your current filters.
                  </div>
                )}
              </div>
            </div>

            <footer>
              The Subreddit Vibe Check · Reddit sentiment
              analysis · Built with Devvit
            </footer>
          </section>
        )}
      </main>
    </div>
  );
};

const Metric = ({
  label,
  value,
  note,
}: {
  label: string;
  value: string | number;
  note: string;
}) => (
  <div className="metric">
    <span>{label}</span>
    <strong>{value}</strong>
    <small>{note}</small>
  </div>
);

const Legend = ({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className: string;
}) => (
  <div className="legend-item">
    <i className={className} />
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
function titleFromBlogUrl(url) {
  const slug = new URL(url).pathname.split('/').filter(Boolean).pop() || 'Article';
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatBlogDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

const evaPosts = (window.evaArticles || []).map((article, index) => ({
  title: article.title,
  description: 'Read this EVA coding interview article directly on LinkedIn.',
  meta: `EVA · LinkedIn · Pattern ${article.number}`,
  url: article.url,
  tags: ['coding', 'eva'],
  thumbnail: 'EVA',
  date: window.evaArticleDates?.[index] || null,
  dateLabel: formatBlogDate(window.evaArticleDates?.[index]),
}));

const androidPosts = (window.androidArticleUrls || []).map((url, index) => ({
  title: titleFromBlogUrl(url),
  description: 'Read this Android article directly on GeeksforGeeks.',
  meta: `GeeksforGeeks · Android article ${index + 1}`,
  url,
  tags: ['android', 'geeksforgeeks'],
  thumbnail: 'ANDROID',
  date: window.androidArticleDates?.[index] || null,
  dateLabel: formatBlogDate(window.androidArticleDates?.[index]),
}));

const leetcodePosts = (window.leetcodeSolutionUrls || []).map((url, index) => {
  const problemSegment = new URL(url).pathname.split('/').filter(Boolean)[1] || 'solution';
  return {
    title: titleFromBlogUrl(`https://leetcode.com/problems/${problemSegment}/`),
    description: 'Open my complete LeetCode solution and explanation.',
    meta: `LeetCode · Solution ${index + 1} of ${(window.leetcodeSolutionUrls || []).length}`,
    url,
    tags: ['coding', 'leetcode'],
    thumbnail: 'CODE',
    date: window.leetcodeSolutionDates?.[index] || null,
    dateLabel: formatBlogDate(window.leetcodeSolutionDates?.[index]),
  };
});

window.blogPosts = [
  {
    title: 'AI research and engineering notes',
    description: 'Research ideas, experiments, and practical AI systems.',
    meta: 'AI · Research notes',
    url: '#',
    tags: ['ai'],
    thumbnail: 'AI',
    date: null,
    dateLabel: 'Undated',
  },
  ...evaPosts,
  ...androidPosts,
  ...leetcodePosts,
].sort((first, second) => {
  const firstTime = first.date ? Date.parse(first.date) : Number.NEGATIVE_INFINITY;
  const secondTime = second.date ? Date.parse(second.date) : Number.NEGATIVE_INFINITY;
  return secondTime - firstTime;
});

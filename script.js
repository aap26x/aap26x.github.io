const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const themeToggle = document.querySelector('#theme-toggle');

menuToggle?.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

const savedTheme = localStorage.getItem('academic-profile-theme');
if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';

themeToggle?.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  if (dark) {
    delete document.documentElement.dataset.theme;
    localStorage.setItem('academic-profile-theme', 'light');
  } else {
    document.documentElement.dataset.theme = 'dark';
    localStorage.setItem('academic-profile-theme', 'dark');
  }
});

const blogTabs = document.querySelectorAll('.blog-tab');
const blogPostList = document.querySelector('#blog-post-list');
const blogPagination = document.querySelector('#blog-pagination');
const blogResultSummary = document.querySelector('#blog-result-summary');
const blogPageSize = 10;
const filterableTags = new Set(['coding', 'android', 'ai']);
let activeBlogFilter = 'all';

function updateBlogTabLabels() {
  if (!Array.isArray(window.blogPosts)) return;
  const labels = {
    all: 'all',
    coding: 'Data Structures & Algorithms',
    android: 'android',
    ai: 'ai',
  };
  blogTabs.forEach((tab) => {
    const filter = tab.dataset.filter;
    const count = filter === 'all'
      ? window.blogPosts.length
      : window.blogPosts.filter((post) => post.tags.includes(filter)).length;
    tab.innerHTML = `<span aria-hidden="true">#</span> ${labels[filter]} (${count})`;
  });
}

function renderPostTags(tags) {
  return tags.map((tag) => filterableTags.has(tag)
    ? `<button type="button" class="post-tag" data-filter-tag="${tag}">#${tag}</button>`
    : `<span class="post-tag-label">#${tag}</span>`).join(' · ');
}

function renderFeatured(entries) {
  return entries;
}

function renderBlogPage(page, filter = activeBlogFilter) {
  if (!blogPostList || !blogPagination || !Array.isArray(window.blogPosts)) return;

  activeBlogFilter = filter;
  const filteredPosts = window.blogPosts.filter((post) => filter === 'all' || post.tags.includes(filter));
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / blogPageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * blogPageSize;
  const pagePosts = filteredPosts.slice(start, start + blogPageSize);
  renderFeatured(pagePosts);
  if (blogResultSummary) {
    const firstResult = filteredPosts.length ? start + 1 : 0;
    const lastResult = start + pagePosts.length;
    blogResultSummary.textContent = `Showing ${firstResult}–${lastResult} out of ${filteredPosts.length} articles`;
  }

  blogPostList.innerHTML = pagePosts.map((post, index) => `
    <li>
      <h2><a class="post-title" href="${post.url}" ${post.url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${post.title}</a></h2>
      <p>${post.description}</p>
      <p class="post-meta">${post.dateLabel ? `${post.dateLabel} · ` : ''}${post.meta} · ${start + index + 1} of ${filteredPosts.length}</p>
      <p class="post-tags">${renderPostTags(post.tags)}</p>
    </li>
  `).join('');

  const pageButtons = [];
  pageButtons.push(`<button type="button" data-blog-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>Previous</button>`);
  const addPageButton = (pageNumber) => {
    pageButtons.push(`<button type="button" data-blog-page="${pageNumber}" class="${pageNumber === currentPage ? 'active' : ''}" aria-current="${pageNumber === currentPage ? 'page' : 'false'}">${pageNumber}</button>`);
  };
  const addEllipsis = () => pageButtons.push('<span class="pagination-ellipsis" aria-hidden="true">…</span>');
  if (totalPages <= 7) {
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) addPageButton(pageNumber);
  } else if (currentPage <= 3) {
    [1, 2, 3].forEach(addPageButton);
    addEllipsis();
    addPageButton(totalPages);
  } else if (currentPage >= totalPages - 2) {
    addPageButton(1);
    addEllipsis();
    [totalPages - 2, totalPages - 1, totalPages].forEach(addPageButton);
  } else {
    addPageButton(1);
    addEllipsis();
    [currentPage - 1, currentPage, currentPage + 1].forEach(addPageButton);
    addEllipsis();
    addPageButton(totalPages);
  }
  pageButtons.push(`<button type="button" data-blog-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>`);
  blogPagination.innerHTML = pageButtons.join('');
  blogPagination.querySelectorAll('[data-blog-page]').forEach((button) => {
    button.addEventListener('click', () => renderBlogPage(Number(button.dataset.blogPage)));
  });
  blogPostList.querySelectorAll('[data-filter-tag]').forEach((button) => {
    button.addEventListener('click', () => {
      const filterButton = [...blogTabs].find((tab) => tab.dataset.filter === button.dataset.filterTag);
      filterButton?.click();
    });
  });
}

updateBlogTabLabels();
renderBlogPage(1);

blogTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const filter = tab.dataset.filter;
    blogTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-selected', String(selected));
    });
    renderBlogPage(1, filter);
  });
});

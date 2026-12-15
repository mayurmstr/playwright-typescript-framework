import { test, expect } from '@fixtures';

/**
 * Read-side contract tests for JSONPlaceholder. Every response body is validated against
 * a strict zod schema inside the client, so these tests focus on behaviour; an unexpected
 * or missing field fails at the client boundary with the offending payload in the error.
 *
 * Write operations are covered by the Restful Booker lifecycle in bookings.spec.ts, which
 * really persists data. (JSONPlaceholder only simulates writes, and its write endpoints
 * proved unreliable — intermittent HTTP 502 — while this suite was being built.)
 */
test.describe('Posts API (read)', { tag: '@api' }, () => {
  test('lists 100 posts that satisfy the schema', { tag: '@smoke' }, async ({ postsApi }) => {
    const posts = await postsApi.list();

    expect(posts).toHaveLength(100);
    expect(new Set(posts.map((p) => p.id)).size).toBe(posts.length);
  });

  test('filters posts by user', { tag: '@regression' }, async ({ postsApi }) => {
    const posts = await postsApi.list({ userId: 3 });

    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 3)).toBe(true);
  });

  test('reads a single post and its comments', { tag: '@regression' }, async ({ postsApi }) => {
    const post = await postsApi.get(1);
    const comments = await postsApi.comments(post.id);

    expect(post.id).toBe(1);
    expect(comments.length).toBeGreaterThan(0);
    expect(comments.every((c) => c.postId === post.id)).toBe(true);
  });

  test(
    'returns 404 for a post that does not exist',
    { tag: '@regression' },
    async ({ postsApi }) => {
      const response = await postsApi.getRaw(999_999);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({});
    },
  );
});

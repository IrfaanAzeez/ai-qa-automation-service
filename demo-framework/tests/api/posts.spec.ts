import { test, expect } from '@playwright/test';
import { api } from '../../src/fixtures/test-data';

/**
 * API tests against JSONPlaceholder, a free fake REST API.
 * In a client project these same patterns verify the real backend contract:
 * status codes, response shape, and error handling — without a browser.
 */
test.describe('Posts API', () => {
  test('GET /posts returns a list of posts', async ({ request }) => {
    const response = await request.get(api.postsPath);
    expect(response.status()).toBe(200);

    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).toMatchObject({
      id: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
      userId: expect.any(Number),
    });
  });

  test('GET /posts/:id returns a single post', async ({ request }) => {
    const response = await request.get(`${api.postsPath}/${api.knownPostId}`);
    expect(response.status()).toBe(200);

    const post = await response.json();
    expect(post.id).toBe(api.knownPostId);
    expect(typeof post.title).toBe('string');
    expect(post.title.length).toBeGreaterThan(0);
  });

  test('POST /posts creates a post and echoes the payload', async ({ request }) => {
    const response = await request.post(api.postsPath, { data: api.newPost });
    expect(response.status()).toBe(201);

    const created = await response.json();
    expect(created).toMatchObject(api.newPost);
    expect(created.id).toEqual(expect.any(Number));
  });

  test('GET /posts/:id for a missing post returns 404', async ({ request }) => {
    const response = await request.get(`${api.postsPath}/${api.missingPostId}`);
    expect(response.status()).toBe(404);
  });
});

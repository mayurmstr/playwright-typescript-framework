import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';
import {
  CommentListSchema,
  PostListSchema,
  PostSchema,
  type Comment,
  type Post,
} from './schemas/post.schema';

/** Read-only client for the JSONPlaceholder `/posts` resource. */
export class PostsApi extends ApiClient {
  list(params: { userId?: number } = {}): Promise<Post[]> {
    return this.send('GET', '/posts', PostListSchema, { params });
  }

  get(id: number): Promise<Post> {
    return this.send('GET', `/posts/${id}`, PostSchema);
  }

  /** Raw lookup, for negative tests that need the status code of a missing post. */
  getRaw(id: number): Promise<APIResponse> {
    return this.raw('GET', `/posts/${id}`);
  }

  comments(postId: number): Promise<Comment[]> {
    return this.send('GET', `/posts/${postId}/comments`, CommentListSchema);
  }
}

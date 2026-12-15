import { z } from 'zod';

export const PostSchema = z.strictObject({
  userId: z.number().int().positive(),
  id: z.number().int().positive(),
  title: z.string().min(1),
  body: z.string(),
});

export const PostListSchema = z.array(PostSchema);

export const CommentSchema = z.strictObject({
  postId: z.number().int().positive(),
  id: z.number().int().positive(),
  name: z.string().min(1),
  email: z.email(),
  body: z.string(),
});

export const CommentListSchema = z.array(CommentSchema);

export type Post = z.infer<typeof PostSchema>;
export type Comment = z.infer<typeof CommentSchema>;

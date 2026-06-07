/**
 * useRealtimeForum — Supabase Realtime hook for live forum updates.
 *
 * Subscribes to `forum_posts` and `forum_comments` tables
 * and provides live comment count updates and new post notifications.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase, supabaseAny } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';

export interface ForumPost {
  id: string;
  category_id: string;
  author_id: string;
  title: string;
  content: string;
  tags: string[];
  upvotes: number;
  comment_count: number;
  is_pinned: boolean;
  is_resolved: boolean;
  created_at: string;
  updated_at: string;
}

export interface ForumComment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id: string | null;
  upvotes: number;
  is_solution: boolean;
  created_at: string;
}

interface UseRealtimeForumOptions {
  categoryId?: string;
  postId?: string;
  pageSize?: number;
}

interface UseRealtimeForumReturn {
  posts: ForumPost[];
  comments: ForumComment[];
  loading: boolean;
  hasMore: boolean;
  newPostCount: number;
  createPost: (title: string, content: string, tags?: string[]) => Promise<ForumPost | null>;
  createComment: (postId: string, content: string, parentId?: string) => Promise<ForumComment | null>;
  upvotePost: (postId: string) => Promise<void>;
  markAsSolution: (commentId: string) => Promise<void>;
  loadMore: () => Promise<void>;
  resetNewPostCount: () => void;
}

export function useRealtimeForum({
  categoryId,
  postId,
  pageSize = 20,
}: UseRealtimeForumOptions = {}): UseRealtimeForumReturn {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [newPostCount, setNewPostCount] = useState(0);

  // Fetch posts or comments
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        if (postId) {
          // Fetch comments for a specific post
          const { data } = await supabaseAny
            .from('forum_comments')
            .select('*')
            .eq('post_id', postId)
            .order('created_at', { ascending: true })
            .limit(100);
          setComments((data as ForumComment[]) ?? []);
        } else {
          // Fetch posts list
          let query = supabaseAny
            .from('forum_posts')
            .select('*')
            .order('is_pinned', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(pageSize);

          if (categoryId) {
            query = query.eq('category_id', categoryId);
          }

          const { data } = await query;
          const p = (data as ForumPost[]) ?? [];
          setPosts(p);
          setHasMore(p.length === pageSize);
        }
      } catch {
        setPosts([]);
        setComments([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [categoryId, postId, pageSize]);

  // Subscribe to real-time changes
  useEffect(() => {
    const channels: ReturnType<typeof supabase.channel>[] = [];

    if (postId) {
      // Subscribe to comments on this post
      const ch = supabase
        .channel(`forum-comments:${postId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'forum_comments',
            filter: `post_id=eq.${postId}`,
          },
          (payload) => {
            const comment = payload.new as ForumComment;
            setComments((prev) => {
              if (prev.some((c) => c.id === comment.id)) return prev;
              return [...prev, comment];
            });
          },
        )
        .subscribe();
      channels.push(ch);
    } else {
      // Subscribe to new posts
      const filter = categoryId ? `category_id=eq.${categoryId}` : undefined;
      const ch = supabase
        .channel(`forum-posts:${categoryId || 'all'}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'forum_posts',
            ...(filter ? { filter } : {}),
          },
          (payload) => {
            const post = payload.new as ForumPost;
            setPosts((prev) => {
              if (prev.some((p) => p.id === post.id)) return prev;
              return [post, ...prev];
            });
            setNewPostCount((prev) => prev + 1);
          },
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'forum_posts',
            ...(filter ? { filter } : {}),
          },
          (payload) => {
            const updated = payload.new as ForumPost;
            setPosts((prev) =>
              prev.map((p) => (p.id === updated.id ? updated : p)),
            );
          },
        )
        .subscribe();
      channels.push(ch);
    }

    return () => {
      channels.forEach((ch) => supabase.removeChannel(ch));
    };
  }, [categoryId, postId]);

  const createPost = useCallback(
    async (title: string, content: string, tags: string[] = []) => {
      if (!user?.id) return null;
      const { data, error } = await supabaseAny
        .from('forum_posts')
        .insert({
          author_id: user.id,
          category_id: categoryId || 'general',
          title,
          content,
          tags,
        })
        .select()
        .single();
      if (error) return null;
      return data as ForumPost;
    },
    [user?.id, categoryId],
  );

  const createComment = useCallback(
    async (targetPostId: string, content: string, parentId?: string) => {
      if (!user?.id) return null;
      const { data, error } = await supabaseAny
        .from('forum_comments')
        .insert({
          post_id: targetPostId,
          author_id: user.id,
          content,
          parent_id: parentId || null,
        })
        .select()
        .single();
      if (error) return null;
      return data as ForumComment;
    },
    [user?.id],
  );

  const upvotePost = useCallback(async (targetPostId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === targetPostId ? { ...p, upvotes: p.upvotes + 1 } : p,
      ),
    );
    await supabaseAny.rpc('increment_post_upvotes', { post_id: targetPostId });
  }, []);

  const markAsSolution = useCallback(async (commentId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId ? { ...c, is_solution: true } : c,
      ),
    );
    await supabaseAny
      .from('forum_comments')
      .update({ is_solution: true })
      .eq('id', commentId);
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return;
    const oldest = posts[posts.length - 1];
    if (!oldest) return;

    let query = supabaseAny
      .from('forum_posts')
      .select('*')
      .lt('created_at', oldest.created_at)
      .order('created_at', { ascending: false })
      .limit(pageSize);

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data } = await query;
    const older = (data as ForumPost[]) ?? [];
    setPosts((prev) => [...prev, ...older]);
    setHasMore(older.length === pageSize);
  }, [hasMore, loading, posts, pageSize, categoryId]);

  const resetNewPostCount = useCallback(() => {
    setNewPostCount(0);
  }, []);

  return {
    posts,
    comments,
    loading,
    hasMore,
    newPostCount,
    createPost,
    createComment,
    upvotePost,
    markAsSolution,
    loadMore,
    resetNewPostCount,
  };
}

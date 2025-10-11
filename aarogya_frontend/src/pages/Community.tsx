import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Heart, 
  Reply, 
  Plus, 
  Send, 
  User, 
  Calendar,
  Filter,
  Search
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/apiService";
import { auth } from "@/lib/firebase";

interface CommunityPost {
  post_id: string;
  user_id: string;
  title: string;
  content: string;
  category?: string;
  timestamp: string;
  replies: Array<{
    user_id: string;
    content: string;
    timestamp: string;
  }>;
}

interface PostFormData {
  title: string;
  content: string;
  category: string;
}

const Community = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [postForm, setPostForm] = useState<PostFormData>({ title: "", content: "", category: "general" });
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const categories = [
    { value: "all", label: "All Posts" },
    { value: "fitness", label: "Fitness" },
    { value: "yoga", label: "Yoga" },
    { value: "health", label: "Health" },
    { value: "general", label: "General" },
  ];

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const response = await apiService.getCommunityPosts();
      setPosts(response.posts || []);
    } catch (error) {
      console.error("Error loading posts:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert("Please log in to create a post");
      return;
    }
    
    if (!postForm.title.trim() || !postForm.content.trim()) {
      alert("Please fill in both title and content");
      return;
    }

    try {
      const response = await apiService.createCommunityPost(
        postForm.title,
        postForm.content,
        postForm.category
      );
      
      if (response.status === "success") {
        setPostForm({ title: "", content: "", category: "general" });
        setShowCreateForm(false);
        loadPosts();
      } else {
        alert("Failed to create post. Please try again.");
      }
    } catch (error) {
      console.error("Error creating post:", error);
      alert(`Error creating post: ${error.message || 'Unknown error'}`);
    }
  };

  const handleReply = async (postId: string) => {
    if (!user || !replyContent.trim()) {
      alert("Please log in and enter a reply");
      return;
    }

    try {
      console.log("Sending reply:", { postId, content: replyContent });
      const response = await apiService.replyToPost(postId, replyContent);
      console.log("Reply response:", response);
      
      if (response.status === "success") {
        setReplyContent("");
        // Reload posts to get the updated data
        await loadPosts();
        // Refresh the selected post with the updated data
        if (selectedPost?.post_id === postId) {
          const updatedPost = await apiService.getPost(postId);
          setSelectedPost(updatedPost);
        }
        alert("Reply posted successfully!");
      } else {
        alert("Failed to post reply. Please try again.");
      }
    } catch (error) {
      console.error("Error replying to post:", error);
      alert(`Error posting reply: ${error.message || 'Unknown error'}`);
    }
  };

  const filteredPosts = posts.filter(post => {
    // Search filter - search in title and content
    const searchTermLower = searchTerm.toLowerCase().trim();
    const matchesSearch = searchTermLower === "" || 
                         post.title.toLowerCase().includes(searchTermLower) ||
                         post.content.toLowerCase().includes(searchTermLower);
    
    // Category filter - filter by selected category
    const matchesCategory = filterCategory === "all" || 
                        (post.category || "general") === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUserDisplayName = (userId: string) => {
    // If it's the current user, show their display name
    if (user && user.uid === userId) {
      return user.displayName || user.email?.split('@')[0] || 'You';
    }
    // For other users, show a more friendly name
    return `Community Member ${userId.slice(-4)}`;
  };

  const getUserInitials = (userId: string) => {
    if (user && user.uid === userId) {
      const name = user.displayName || user.email?.split('@')[0] || 'You';
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return `U${userId.slice(-1)}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading community posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Health{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Community
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Connect with fellow health enthusiasts, share experiences, and get support
          </p>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search posts by title or content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                  >
                    ×
                  </Button>
                )}
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 border border-input rounded-md bg-background"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Post
            </Button>
          </div>
        </motion.div>

        {/* Create Post Form */}
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <CardTitle>Create New Post</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreatePost} className="space-y-4">
                  <Input
                    placeholder="Post title..."
                    value={postForm.title}
                    onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                    required
                  />
                  <Textarea
                    placeholder="Share your thoughts, experiences, or ask questions..."
                    value={postForm.content}
                    onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                    rows={4}
                    required
                  />
                  <select
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                    className="px-3 py-2 border border-input rounded-md bg-background"
                  >
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex items-center gap-2">
                      <Send className="w-4 h-4" />
                      Post
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Search Results Info */}
        {searchTerm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-center"
          >
            <p className="text-sm text-muted-foreground">
              {filteredPosts.length === 0 
                ? `No posts found for "${searchTerm}"`
                : `Found ${filteredPosts.length} post${filteredPosts.length === 1 ? '' : 's'} for "${searchTerm}"`
              }
            </p>
          </motion.div>
        )}

        {/* Posts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPosts.map((post, index) => (
            <motion.div
              key={post.post_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedPost(post)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-semibold text-primary">
                          {getUserInitials(post.user_id)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{getUserDisplayName(post.user_id)}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(post.timestamp)}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {post.category || "General"}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{post.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {post.replies.length} replies
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary">
                      Read More
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {searchTerm ? "No posts found" : "No posts available"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? (
                <>
                  No posts match your search for "<span className="font-medium">{searchTerm}</span>". 
                  <br />
                  Try different keywords or clear your search.
                </>
              ) : (
                "Be the first to start a conversation!"
              )}
            </p>
            <div className="flex gap-2 justify-center">
              {searchTerm && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchTerm("")}
                >
                  Clear Search
                </Button>
              )}
              {!searchTerm && (
                <Button onClick={() => setShowCreateForm(true)}>
                  Create First Post
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden"
          >
            <div className="p-6 border-b">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xs font-semibold text-primary">
                      {getUserInitials(selectedPost.user_id)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{getUserDisplayName(selectedPost.user_id)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(selectedPost.timestamp)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPost(null)}
                >
                  ×
                </Button>
              </div>
              <h2 className="text-xl font-bold mb-2">{selectedPost.title}</h2>
              <p className="text-muted-foreground">{selectedPost.content}</p>
            </div>
            
            <div className="p-6 max-h-96 overflow-y-auto">
              <h3 className="font-semibold mb-4">Replies ({selectedPost.replies.length})</h3>
              {selectedPost.replies.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No replies yet. Be the first to respond!
                </p>
              ) : (
                <div className="space-y-4">
                  {selectedPost.replies.map((reply, index) => (
                    <div key={index} className="border-l-2 border-primary/20 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-semibold text-primary">
                            {getUserInitials(reply.user_id)}
                          </span>
                        </div>
                        <span className="font-medium text-sm">{getUserDisplayName(reply.user_id)}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(reply.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-6 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={() => handleReply(selectedPost.post_id)}
                  disabled={!replyContent.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Community;

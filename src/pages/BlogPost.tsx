import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchPost } from "../lib/api";
import { motion } from "motion/react";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchPost(slug).then(setPost).finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!post) return <div className="min-h-screen flex items-center justify-center">Post not found</div>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-20">
      <Link to="/blog" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-12">
        <ArrowLeft size={16} /> Back to archive
      </Link>

      <motion.article 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex items-center gap-6 text-white/30 font-mono text-xs uppercase tracking-widest mb-6">
          <span className="flex items-center gap-2">
            <Calendar size={14} /> {new Date(post.published_at).toLocaleDateString()}
          </span>
          <span className="flex items-center gap-2">
            <Clock size={14} /> 5 min read
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-light tracking-tight leading-tight mb-12">
          {post.title}
        </h1>

        <div className="prose prose-invert prose-orange max-w-none prose-p:text-white/70 prose-p:leading-relaxed prose-headings:font-light prose-headings:tracking-tight">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </motion.article>
      
      <div className="mt-32 pt-12 border-t border-white/10">
        <h3 className="text-sm font-mono uppercase tracking-widest text-orange-500 mb-6">Keep reading</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {/* Navigation to next/prev posts could go here */}
        </div>
      </div>
    </div>
  );
}

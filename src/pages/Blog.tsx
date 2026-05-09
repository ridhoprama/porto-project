import { useEffect, useState } from "react";
import { fetchPosts } from "../lib/api";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Blog() {
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    fetchPosts().then(setPosts);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-20"
      >
        <span className="text-orange-500 font-mono tracking-widest uppercase text-sm">Journal</span>
        <h1 className="text-6xl font-light tracking-tight mt-2">Writing Archive</h1>
        <p className="text-white/40 mt-6 text-xl font-light">
          Observations on software design, code architecture, and the digital landscape.
        </p>
      </motion.div>

      <div className="space-y-12">
        {posts.map((post, i) => (
          <motion.div 
            key={post.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link to={`/blog/${post.slug}`} className="group block">
              <div className="flex flex-col md:flex-row md:items-baseline gap-4 mb-2">
                <span className="text-orange-500 font-mono text-sm uppercase tracking-widest shrink-0">
                  {new Date(post.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <h2 className="text-3xl font-light group-hover:text-orange-500 transition-colors tracking-tight">
                  {post.title}
                </h2>
              </div>
              <p className="text-white/40 line-clamp-2 leading-relaxed ml-0 md:ml-[110px]">
                {post.content.replace(/[#*`]/g, "").slice(0, 200)}...
              </p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

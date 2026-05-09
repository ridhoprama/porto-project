import { useEffect, useState } from "react";
import { fetchProfile, fetchProjects, fetchPosts } from "../lib/api";
import { motion } from "motion/react";
import { ArrowRight, Github, Twitter, Mail, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

export default function Home() {
  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    fetchProfile().then(setProfile);
    fetchProjects().then(setProjects);
    fetchPosts().then(setPosts);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="min-h-[90vh] px-6 flex flex-col justify-center max-w-7xl mx-auto w-full">
        {profile && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col gap-6"
          >
            <span className="text-orange-500 font-mono tracking-widest uppercase text-sm">Greetings, I am</span>
            <h1 className="text-7xl md:text-9xl font-light tracking-tighter leading-none">
              {profile.name.split(" ").map((word: string, i: number) => (
                <span key={i} className="block">{word}</span>
              ))}
            </h1>
            <p className="max-w-2xl text-xl text-white/60 font-light leading-relaxed">
              {profile.bio}
            </p>
            <div className="flex gap-4 mt-8">
              <a href={`mailto:${profile.email}`} className="group flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full font-medium hover:bg-orange-500 hover:text-white transition-all">
                Work with me <Mail size={18} />
              </a>
              <div className="flex items-center gap-4 px-6 text-white/60">
                <Github size={20} className="hover:text-white cursor-pointer" />
                <Twitter size={20} className="hover:text-white cursor-pointer" />
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* Projects Section */}
      <section className="py-32 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <div>
              <span className="text-orange-500 font-mono uppercase text-sm">Portfolio</span>
              <h2 className="text-4xl md:text-6xl font-light mt-2 tracking-tight">Selected Works</h2>
            </div>
            <Link to="/works" className="text-white/40 hover:text-white transition-colors flex items-center gap-2 group mb-2">
              View all <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {projects.map((project, i) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="aspect-[16/10] bg-zinc-900 rounded-2xl overflow-hidden relative mb-6">
                  {project.image_url ? (
                    <img src={project.image_url} alt={project.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10 font-mono text-8xl uppercase tracking-tighter">
                      {project.title.charAt(0)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ExternalLink className="text-white" size={32} />
                  </div>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-light tracking-tight group-hover:text-orange-500 transition-colors">{project.title}</h3>
                    <p className="text-white/40 mt-1 max-w-sm line-clamp-2">{project.description}</p>
                  </div>
                  <span className="text-white/20 font-mono text-xs mt-2 uppercase tracking-widest">
                    {new Date(project.created_at).getFullYear()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Teaser Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
            <div className="md:col-span-1">
              <span className="text-orange-500 font-mono uppercase text-sm">Thoughts</span>
              <h2 className="text-4xl md:text-5xl font-light mt-2 tracking-tight">Lately on the blog</h2>
              <p className="text-white/40 mt-6 leading-relaxed">
                Writing about design, technology, and the intersection of human experience and artificial intelligence.
              </p>
              <Link to="/blog" className="mt-8 flex items-center gap-2 py-2 text-white hover:text-orange-500 transition-colors underline underline-offset-8">
                Read all posts <ArrowRight size={16} />
              </Link>
            </div>
            
            <div className="md:col-span-2 flex flex-col gap-10">
              {posts.slice(0, 3).map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group flex justify-between items-center py-8 border-b border-white/5 hover:border-white/20 transition-all">
                  <div className="flex flex-col gap-2">
                    <span className="text-white/20 font-mono text-xs uppercase tracking-widest">
                      {new Date(post.published_at).toLocaleDateString()}
                    </span>
                    <h3 className="text-2xl md:text-3xl font-light group-hover:text-orange-500 transition-colors">{post.title}</h3>
                  </div>
                  <ArrowRight className="text-white/20 group-hover:text-orange-500 group-hover:translate-x-2 transition-all" size={24} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect } from "react";
import { getAuthToken, fetchProfile, fetchProjects, fetchPosts, adminUpdateProfile, adminAddProject, adminDeleteProject, adminAddPost, adminUpdatePost, adminDeletePost, logout } from "../lib/api";
import { useNavigate, Routes, Route, Link, useLocation } from "react-router-dom";
import { User, Briefcase, FileText, Plus, Trash2, LogOut, Save, Image as ImageIcon, Check, Loader2, X } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function Admin() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = getAuthToken();

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  if (!token) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row gap-12">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="sticky top-28 space-y-2">
          <Link to="/admin" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === "/admin" ? "bg-white text-black" : "hover:bg-white/5"}`}>
            <User size={18} /> Profile
          </Link>
          <Link to="/admin/portfolio" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === "/admin/portfolio" ? "bg-white text-black" : "hover:bg-white/5"}`}>
            <Briefcase size={18} /> Portfolio
          </Link>
          <Link to="/admin/blog" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === "/admin/blog" ? "bg-white text-black" : "hover:bg-white/5"}`}>
            <FileText size={18} /> Blog Posts
          </Link>
          <hr className="my-6 border-white/10" />
          <button 
            onClick={() => { logout(); navigate("/"); }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-red-500 transition-colors w-full"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-1 min-w-0">
        <Routes>
          <Route index element={<ProfileManager />} />
          <Route path="portfolio" element={<PortfolioManager />} />
          <Route path="blog" element={<BlogManager />} />
        </Routes>
      </main>
    </div>
  );
}

function ProfileManager() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchProfile().then(setProfile).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateProfile(profile);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light tracking-tight">Identity</h2>
        <p className="text-white/40 mt-1">Manage your public information</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 bg-zinc-900/50 p-8 rounded-3xl border border-white/5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Full Name</label>
            <input 
              type="text" 
              value={profile.name}
              onChange={(e) => setProfile({...profile, name: e.target.value})}
              className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Email Address</label>
            <input 
              type="email" 
              value={profile.email}
              onChange={(e) => setProfile({...profile, email: e.target.value})}
              className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Bio / Headline</label>
          <textarea 
            rows={4}
            value={profile.bio}
            onChange={(e) => setProfile({...profile, bio: e.target.value})}
            className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors resize-none"
          />
        </div>

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-white text-black px-8 py-3 rounded-xl font-medium hover:bg-orange-500 hover:text-white transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  );
}

function PortfolioManager() {
  const [projects, setProjects] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newProject, setNewProject] = useState({ title: "", description: "", link: "" });
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("title", newProject.title);
    formData.append("description", newProject.description);
    formData.append("link", newProject.link);
    if (image) formData.append("image", image);

    try {
      await adminAddProject(formData);
      const updated = await fetchProjects();
      setProjects(updated);
      setShowAdd(false);
      setNewProject({ title: "", description: "", link: "" });
      setImage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure?")) {
      await adminDeleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight">Portfolio</h2>
          <p className="text-white/40 mt-1">Showcase your best projects</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-zinc-800 hover:bg-zinc-700 text-white p-3 rounded-full transition-colors"
        >
          {showAdd ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-zinc-900 border border-white/5 p-8 rounded-3xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Title</label>
              <input 
                type="text" 
                required
                value={newProject.title}
                onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Link (Optional)</label>
              <input 
                type="text" 
                value={newProject.link}
                onChange={(e) => setNewProject({...newProject, link: e.target.value})}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Description</label>
            <textarea 
              required
              rows={3}
              value={newProject.description}
              onChange={(e) => setNewProject({...newProject, description: e.target.value})}
              className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors resize-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Thumbnail</label>
            <div className="flex items-center gap-4">
               <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="text-sm text-white/40"
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-white text-black py-4 rounded-xl font-medium hover:bg-orange-500 hover:text-white transition-all disabled:opacity-50"
          >
            {loading ? "Adding Project..." : "Create Project"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        {projects.map((project) => (
          <div key={project.id} className="bg-zinc-900/40 p-6 rounded-2xl border border-white/5 flex items-center gap-6">
            <div className="w-20 h-12 bg-zinc-800 rounded-lg overflow-hidden shrink-0">
               {project.image_url && <img src={project.image_url} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1">
              <h4 className="font-medium">{project.title}</h4>
              <p className="text-xs text-white/30 truncate max-w-md">{project.description}</p>
            </div>
            <button 
              onClick={() => handleDelete(project.id)}
              className="p-2 text-white/20 hover:text-red-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BlogManager() {
  const [posts, setPosts] = useState<any[]>([]);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    fetchPosts().then(setPosts);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPost.id) {
      await adminUpdatePost(editingPost.id, editingPost);
    } else {
      await adminAddPost(editingPost);
    }
    const updated = await fetchPosts();
    setPosts(updated);
    setEditingPost(null);
    setShowAdd(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure?")) {
      await adminDeletePost(id);
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight">Blog Posts</h2>
          <p className="text-white/40 mt-1">Share your knowledge with others</p>
        </div>
        <button 
          onClick={() => { setEditingPost({ title: "", content: "", slug: "" }); setShowAdd(true); }}
          className="bg-zinc-800 hover:bg-zinc-700 text-white p-3 rounded-full transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {(showAdd || editingPost) && (
        <form onSubmit={handleSave} className="bg-zinc-900 border border-white/5 p-8 rounded-3xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Title</label>
              <input 
                type="text" 
                required
                value={editingPost.title}
                onChange={(e) => setEditingPost({...editingPost, title: e.target.value})}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">URL Slug</label>
              <input 
                type="text" 
                required
                value={editingPost.slug}
                onChange={(e) => setEditingPost({...editingPost, slug: e.target.value})}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Content (Markdown)</label>
              <textarea 
                required
                rows={12}
                value={editingPost.content}
                onChange={(e) => setEditingPost({...editingPost, content: e.target.value})}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:border-orange-500 outline-none transition-colors resize-none font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40 font-mono">Preview</label>
              <div className="w-full bg-black/40 border border-white/5 rounded-xl p-4 h-[300px] overflow-auto prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{editingPost.content}</ReactMarkdown>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <button 
              type="button"
              onClick={() => { setEditingPost(null); setShowAdd(false); }}
              className="px-6 py-2 text-white/40 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="bg-white text-black px-8 py-3 rounded-xl font-medium hover:bg-orange-500 hover:text-white transition-all flex items-center gap-2"
            >
              <Save size={18} /> {editingPost.id ? "Update Post" : "Publish Post"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-zinc-900/40 p-6 rounded-2xl border border-white/5 flex items-center justify-between">
            <div>
              <h4 className="font-medium">{post.title}</h4>
              <p className="text-xs text-white/30">/{post.slug} • {new Date(post.published_at).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => { setEditingPost(post); setShowAdd(false); }}
                className="p-2 text-white/40 hover:text-white transition-colors"
              >
                Edit
              </button>
              <button 
                onClick={() => handleDelete(post.id)}
                className="p-2 text-white/20 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

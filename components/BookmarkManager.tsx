// "use client";

// import { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabase";
// import { Trash2, Plus, LogOut, Loader } from "lucide-react";
// import { useAuth } from "./AuthContext";
// import { RealtimeChannel } from "@supabase/supabase-js";

// interface Bookmark {
//   id: string;
//   title: string;
//   url: string;
//   created_at: string;
// }

// export function BookmarkManager() {
//   const { user, signOut } = useAuth();
//   const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [newTitle, setNewTitle] = useState("");
//   const [newUrl, setNewUrl] = useState("");
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [realtimeChannel, setRealtimeChannel] = useState<RealtimeChannel | null>(null);

//   useEffect(() => {
//     if (!user) return;

//     const loadBookmarks = async () => {
//       setLoading(true);
//       try {
//         const { data, error } = await supabase
//   .from("bookmarks")
//   .select("*")
//   .eq("user_id", user.id)   // 🔥 ADD THIS LINE
//   .order("created_at", { ascending: false });

//         if (error) throw error;
//         setBookmarks(data || []);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : "Failed to load bookmarks");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadBookmarks();

//     const channel = supabase
//       .channel(`bookmarks:${user.id}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "*",
//           schema: "public",
//           table: "bookmarks",
//           filter: `user_id=eq.${user.id}`,
//         },
//         (payload) => {
//           if (payload.eventType === "INSERT") {
//             setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
//           } else if (payload.eventType === "DELETE") {
//             setBookmarks((prev) =>
//               prev.filter((b) => b.id !== (payload.old as Bookmark).id)
//             );
//           } else if (payload.eventType === "UPDATE") {
//             setBookmarks((prev) =>
//               prev.map((b) =>
//                 b.id === (payload.new as Bookmark).id
//                   ? (payload.new as Bookmark)
//                   : b
//               )
//             );
//           }
//         }
//       )
//       .subscribe();

//     setRealtimeChannel(channel);

//     return () => {
//       channel.unsubscribe();
//     };
//   }, [user]);

//   const handleAddBookmark = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!newTitle.trim() || !newUrl.trim()) {
//       setError("Please fill in all fields");
//       return;
//     }

//     try {
//       setSubmitting(true);
//       setError(null);

//       const urlObj = new URL(newUrl);

//       const { error } = await supabase.from("bookmarks").insert({
//         title: newTitle,
//         url: urlObj.toString(),
//         user_id: user?.id,
//       });

//       if (error) throw error;

//       setNewTitle("");
//       setNewUrl("");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Failed to add bookmark");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDeleteBookmark = async (id: string) => {
//     try {
//       setError(null);
//       const { error } = await supabase
//         .from("bookmarks")
//         .delete()
//         .eq("id", id);

//       if (error) throw error;
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Failed to delete bookmark");
//     }
//   };

//   const handleSignOut = async () => {
//     try {
//       setError(null);
//       await signOut();
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Failed to sign out");
//     }
//   };

//   return (
//   <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex">

//     {/* SIDEBAR */}
//     <aside className="w-64 bg-slate-950 border-r border-slate-800 p-6 hidden md:block">
//       <h1 className="text-2xl font-bold mb-8 text-blue-400">
//         SmartBookmarks
//       </h1>

//       <div className="space-y-4 text-slate-300">
//         <p className="text-sm">{user?.email}</p>

//         <button
//           onClick={handleSignOut}
//           className="w-full mt-6 bg-red-600 hover:bg-red-700 py-2 rounded-lg transition"
//         >
//           Sign Out
//         </button>
//       </div>
//     </aside>

//     {/* MAIN CONTENT */}
//     <main className="flex-1 p-8 max-w-6xl mx-auto">

//       {/* TOP SECTION */}
//       <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">

//         <div>
//           <h2 className="text-3xl font-bold">Dashboard</h2>
//           <p className="text-slate-400 mt-1">
//             Manage and organize your bookmarks
//           </p>
//         </div>

//         {/* Stats Card */}
//         <div className="bg-slate-800 px-6 py-4 rounded-xl shadow-lg">
//           <p className="text-slate-400 text-sm">Total Bookmarks</p>
//           <p className="text-2xl font-bold text-blue-400">
//             {bookmarks.length}
//           </p>
//         </div>
//       </div>

//       {/* ADD BOOKMARK */}
//       <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl mb-10 border border-slate-700">
//         <h3 className="text-xl font-semibold mb-6 text-blue-400">
//           Add New Bookmark
//         </h3>

//         <form
//           onSubmit={handleAddBookmark}
//           className="grid md:grid-cols-3 gap-4"
//         >
//           <input
//             type="text"
//             value={newTitle}
//             onChange={(e) => setNewTitle(e.target.value)}
//             placeholder="Title"
//             className="px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
//           />

//           <input
//             type="url"
//             value={newUrl}
//             onChange={(e) => setNewUrl(e.target.value)}
//             placeholder="https://example.com"
//             className="px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
//           />

//           <button
//             type="submit"
//             disabled={submitting}
//             className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 transition-all px-4 py-3 rounded-lg font-semibold shadow-lg"
//           >
//             {submitting ? (
//               <>
//                 <Loader className="w-4 h-4 animate-spin" />
//                 Adding...
//               </>
//             ) : (
//               <>
//                 <Plus className="w-4 h-4" />
//                 Add
//               </>
//             )}
//           </button>
//         </form>
//       </div>

//       {/* BOOKMARK LIST */}
//       <div className="grid md:grid-cols-2 gap-6">
//         {bookmarks.length === 0 ? (
//           <div className="col-span-full text-center text-slate-400">
//             🚀 No bookmarks yet. Add your first one.
//           </div>
//         ) : (
//           bookmarks.map((bookmark) => (
//             <div
//               key={bookmark.id}
//               className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700 hover:shadow-blue-500/20 transition-all duration-300 group"
//             >
//               <a
//                 href={bookmark.url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//               >
//                 <h3 className="text-lg font-semibold text-blue-400 group-hover:underline">
//                   {bookmark.title}
//                 </h3>
//                 <p className="text-sm text-slate-400 truncate mt-2">
//                   {bookmark.url}
//                 </p>
//               </a>

//               <div className="flex justify-between items-center mt-6">
//                 <span className="text-xs text-slate-500">
//                   {new Date(bookmark.created_at).toLocaleDateString()}
//                 </span>

//                 <button
//                   onClick={() => handleDeleteBookmark(bookmark.id)}
//                   className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 transition"
//                 >
//                   <Trash2 className="w-4 h-4 text-red-400" />
//                 </button>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

//     </main>
//   </div>
// );

// }



"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Trash2, Plus, LogOut, Loader } from "lucide-react";
import { useAuth } from "./AuthContext";

interface Bookmark {
  id: string;
  title: string;
  url: string;
  created_at: string;
}

export function BookmarkManager() {
  const { user, signOut } = useAuth();

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ==============================
     LOAD BOOKMARKS + REALTIME
  =============================== */

  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const loadBookmarks = async () => {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", user.id) // 🔥 important
        .order("created_at", { ascending: false });

      if (!error && isMounted) {
        setBookmarks(data || []);
      }

      if (error && isMounted) {
        setError("Failed to load bookmarks");
      }

      setLoading(false);
    };

    loadBookmarks();

    // Real-time subscription
    const channel = supabase
      .channel(`bookmarks-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (!isMounted) return;

          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
          }

          if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== (payload.old as Bookmark).id)
            );
          }

          if (payload.eventType === "UPDATE") {
            setBookmarks((prev) =>
              prev.map((b) =>
                b.id === (payload.new as Bookmark).id
                  ? (payload.new as Bookmark)
                  : b
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [user]);

  /* ==============================
     ADD BOOKMARK
  =============================== */

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (!newTitle.trim() || !newUrl.trim()) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const { error } = await supabase.from("bookmarks").insert({
        title: newTitle,
        url: newUrl,
        user_id: user.id,
      });

      if (error) throw error;

      setNewTitle("");
      setNewUrl("");
    } catch {
      setError("Failed to add bookmark");
    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
     DELETE BOOKMARK
  =============================== */

  const handleDeleteBookmark = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id); // 🔥 double safety

      if (error) throw error;
    } catch {
      setError("Failed to delete bookmark");
    }
  };

  /* ==============================
     SIGN OUT
  =============================== */

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      setError("Failed to sign out");
    }
  };

  /* ==============================
     UI
  =============================== */

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex">
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 p-6 hidden md:block">
        <h1 className="text-2xl font-bold mb-8 text-blue-400">
          SmartBookmarks
        </h1>

        <div className="space-y-4 text-slate-300">
          <p className="text-sm">{user?.email}</p>

          <button
            onClick={handleSignOut}
            className="w-full mt-6 bg-red-600 hover:bg-red-700 py-2 rounded-lg transition"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-8 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div>
            <h2 className="text-3xl font-bold">Dashboard</h2>
            <p className="text-slate-400 mt-1">
              Manage and organize your bookmarks
            </p>
          </div>

          <div className="bg-slate-800 px-6 py-4 rounded-xl shadow-lg">
            <p className="text-slate-400 text-sm">Total Bookmarks</p>
            <p className="text-2xl font-bold text-blue-400">
              {bookmarks.length}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-600/20 text-red-400 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* ADD FORM */}
        <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl mb-10 border border-slate-700">
          <h3 className="text-xl font-semibold mb-6 text-blue-400">
            Add New Bookmark
          </h3>

          <form onSubmit={handleAddBookmark} className="grid md:grid-cols-3 gap-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title"
              className="px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com"
              className="px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 transition-all px-4 py-3 rounded-lg font-semibold shadow-lg"
            >
              {submitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add
                </>
              )}
            </button>
          </form>
        </div>

        {/* LIST */}
        <div className="grid md:grid-cols-2 gap-6">
          {loading ? (
            <Loader className="animate-spin mx-auto" />
          ) : bookmarks.length === 0 ? (
            <div className="col-span-full text-center text-slate-400">
              🚀 No bookmarks yet. Add your first one.
            </div>
          ) : (
            bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700 hover:shadow-blue-500/20 transition-all duration-300"
              >
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <h3 className="text-lg font-semibold text-blue-400 hover:underline">
                    {bookmark.title}
                  </h3>
                  <p className="text-sm text-slate-400 truncate mt-2">
                    {bookmark.url}
                  </p>
                </a>

                <div className="flex justify-between items-center mt-6">
                  <span className="text-xs text-slate-500">
                    {new Date(bookmark.created_at).toLocaleDateString()}
                  </span>

                  <button
                    onClick={() => handleDeleteBookmark(bookmark.id)}
                    className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

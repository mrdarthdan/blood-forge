(() => {
  // Public Supabase project URL + publishable key (safe in browser code:
  // row-level access is enforced in Postgres via RLS on public.bloodforge_progress).
  const SUPABASE_URL = "https://htkbjbfjipbrzidnafrs.supabase.co";
  const SUPABASE_KEY = "sb_publishable_XhiTniGMnL449MnIPNAGtw_7Hvi_T9i";
  const AUTH_STORAGE_KEY = "blood_forge_auth_v1";

  function loadSession() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.access_token || !parsed.user || !parsed.user.id) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    try {
      if (!session) localStorage.removeItem(AUTH_STORAGE_KEY);
      else localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch (e) {
      console.warn("Could not save auth session:", e);
    }
  }

  function normalizeAuthPayload(data) {
    if (!data || !data.access_token || !data.user) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAt = data.expires_at || nowSec + (data.expires_in || 3600);
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token || "",
      expires_at: expiresAt,
      user: {
        id: data.user.id,
        email: data.user.email || "",
      },
    };
  }

  async function parseJsonSafe(resp) {
    const txt = await resp.text();
    if (!txt) return null;
    try {
      return JSON.parse(txt);
    } catch {
      return { message: txt };
    }
  }

  function extractError(data, fallback) {
    if (!data) return fallback;
    return (
      data.error_description ||
      data.msg ||
      data.message ||
      data.error ||
      fallback
    );
  }

  let session = loadSession();

  async function refreshIfNeeded(force = false) {
    if (!session) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!force && session.expires_at && session.expires_at - nowSec > 60) {
      return session;
    }
    if (!session.refresh_token) {
      session = null;
      saveSession(null);
      return null;
    }
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    const data = await parseJsonSafe(resp);
    if (!resp.ok) {
      session = null;
      saveSession(null);
      throw new Error(extractError(data, "Session expired. Please sign in again."));
    }
    session = normalizeAuthPayload(data);
    saveSession(session);
    return session;
  }

  async function signIn(email, password) {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await parseJsonSafe(resp);
    if (!resp.ok) {
      throw new Error(extractError(data, "Sign-in failed. Check your email and password."));
    }
    session = normalizeAuthPayload(data);
    saveSession(session);
    return { session, needsConfirmation: false };
  }

  async function signUp(email, password) {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await parseJsonSafe(resp);
    if (!resp.ok) {
      throw new Error(extractError(data, "Account creation failed."));
    }
    const maybeSession = normalizeAuthPayload(data);
    if (maybeSession) {
      session = maybeSession;
      saveSession(session);
      return { session, needsConfirmation: false };
    }
    return { session: null, needsConfirmation: true };
  }

  async function signOut() {
    const cur = session;
    session = null;
    saveSession(null);
    if (cur && cur.access_token) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${cur.access_token}`,
          },
        });
      } catch {
        // Best-effort remote revoke; local session already cleared.
      }
    }
  }

  async function authedRest(path, options = {}, retried = false) {
    const active = await refreshIfNeeded(false);
    if (!active) throw new Error("Not signed in.");
    const headers = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${active.access_token}`,
      ...(options.headers || {}),
    };
    const resp = await fetch(`${SUPABASE_URL}${path}`, { ...options, headers });
    if (resp.status === 401 && !retried) {
      await refreshIfNeeded(true);
      return authedRest(path, options, true);
    }
    const data = await parseJsonSafe(resp);
    if (!resp.ok) {
      throw new Error(extractError(data, `Supabase error (HTTP ${resp.status})`));
    }
    return data;
  }

  async function hasAppAccess(appSlug = "blood-forge") {
    if (!session) return false;
    const uid = encodeURIComponent(session.user.id);
    const [admins, grants] = await Promise.all([
      authedRest(`/rest/v1/vpages_admins?user_id=eq.${uid}&select=user_id`, { method: "GET" }),
      authedRest(
        `/rest/v1/vpages_app_access?user_id=eq.${uid}&app_slug=eq.${encodeURIComponent(appSlug)}&select=app_slug`,
        { method: "GET" }
      ),
    ]);
    return (
      (Array.isArray(admins) && admins.length > 0) ||
      (Array.isArray(grants) && grants.length > 0)
    );
  }

  async function fetchProgress() {
    if (!session) return null;
    const uid = encodeURIComponent(session.user.id);
    const rows = await authedRest(
      `/rest/v1/bloodforge_progress?user_id=eq.${uid}&select=xp,streak,completed,drafts,attempts,hints_used,last_quest_id,updated_at`,
      { method: "GET" }
    );
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const r = rows[0];
    return {
      xp: Number(r.xp) || 0,
      streak: Number(r.streak) || 0,
      completed: r.completed && typeof r.completed === "object" ? r.completed : {},
      drafts: r.drafts && typeof r.drafts === "object" ? r.drafts : {},
      attempts: r.attempts && typeof r.attempts === "object" ? r.attempts : {},
      hintsUsed: r.hints_used && typeof r.hints_used === "object" ? r.hints_used : {},
      lastQuestId: r.last_quest_id || "c0-q1",
      updatedAt: r.updated_at || null,
    };
  }

  async function saveProgress(state) {
    if (!session) return null;
    const payload = {
      user_id: session.user.id,
      xp: Math.max(0, Math.floor(Number(state.xp) || 0)),
      streak: Math.max(0, Math.floor(Number(state.streak) || 0)),
      completed: state.completed || {},
      drafts: state.drafts || {},
      attempts: state.attempts || {},
      hints_used: state.hintsUsed || {},
      last_quest_id: state.lastQuestId || "c0-q1",
    };
    const rows = await authedRest(
      `/rest/v1/bloodforge_progress?on_conflict=user_id`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=representation",
        },
        body: JSON.stringify(payload),
      }
    );
    return Array.isArray(rows) && rows[0] ? rows[0].updated_at : new Date().toISOString();
  }

  function mergeProgress(local, cloud) {
    if (!cloud) return { ...local };
    const mergedCompleted = { ...(cloud.completed || {}), ...(local.completed || {}) };
    const mergedDrafts = { ...(local.drafts || {}), ...(cloud.drafts || {}) };
    // Keep any local draft for quests that have no cloud draft yet
    for (const [k, v] of Object.entries(local.drafts || {})) {
      if (mergedDrafts[k] === undefined) mergedDrafts[k] = v;
    }
    const mergedAttempts = { ...(cloud.attempts || {}) };
    for (const [k, v] of Object.entries(local.attempts || {})) {
      mergedAttempts[k] = Math.max(Number(mergedAttempts[k] || 0), Number(v || 0));
    }
    const mergedHints = { ...(cloud.hintsUsed || {}), ...(local.hintsUsed || {}) };

    // Sum XP cleanly: never lose XP from either device; if new quests merged from both, sum them
    let completedXpSum = 0;
    for (const item of Object.values(mergedCompleted)) {
      if (item && typeof item.xp === "number") completedXpSum += item.xp;
    }
    const mergedXp = Math.max(Number(local.xp || 0), Number(cloud.xp || 0), completedXpSum);
    const mergedStreak = Math.max(Number(local.streak || 0), Number(cloud.streak || 0));

    const cloudCount = Object.keys(cloud.completed || {}).length;
    const localCount = Object.keys(local.completed || {}).length;
    const lastQuestId =
      cloudCount >= localCount
        ? cloud.lastQuestId || local.lastQuestId || "c0-q1"
        : local.lastQuestId || cloud.lastQuestId || "c0-q1";

    return {
      xp: mergedXp,
      streak: mergedStreak,
      completed: mergedCompleted,
      drafts: mergedDrafts,
      attempts: mergedAttempts,
      hintsUsed: mergedHints,
      lastQuestId,
    };
  }

  window.BLOOD_SYNC = {
    getSession: () => session,
    isSignedIn: () => !!(session && session.user && session.user.id),
    refreshIfNeeded,
    signIn,
    signOut,
    hasAppAccess,
    fetchProgress,
    saveProgress,
    mergeProgress,
  };
})();

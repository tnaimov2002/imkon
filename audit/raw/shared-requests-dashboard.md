# Shared Requests — dashboard feature

These are cross-cutting needs the dashboard agent identified that live OUTSIDE the
dashboard folder / its `dashboard` i18n namespace. The dashboard ships an honest
graceful state for each meanwhile (no fabricated success, no dead controls).

---

## 1. AI memory store for "Clear AI chat history" (SettingsPage)

**Need:** SettingsPage §6 "Clear AI chat history" must delete the user's AI
conversation history. There is no reachable table for this.

**Findings:**
- `public.ai_memory_conversations` does NOT exist (verified via live schema query).
- No `public.*` bridge view/RPC exposes AI memory deletion to the SPA.

**Meanwhile (shipped):** `dashboardApi.isAiMemoryAvailable()` feature-detects
`supabaseAny.from('ai_memory_conversations')`. Because the relation is missing,
the control renders **disabled** with an honest helper line
(`settings.data.clearAiUnavailable`): "Not available yet — AI history clearing is
pending a backend connection." No fake success.

**Requested (backend/another agent):** Provide ONE of:
- a `public.ai_memory_conversations` view (+ delete RLS scoped to `auth.uid()`), or
- an RPC `public.clear_my_ai_memory()` (SECURITY DEFINER, deletes the caller's
  conversations + messages).

Once present, `isAiMemoryAvailable()` returns true automatically and the control
should be wired to call it behind a confirmation dialog.

---

## 2. Per-user "next appointment" source (HealthWidget)

**Need:** The dashboard HealthWidget previously showed a hardcoded fake
appointment (Dr. Karimov, Cardiologist 10:00). There is no `public.*` source for
a user's next upcoming appointment exposed to the dashboard.

**Meanwhile (shipped):** HealthWidget renders an honest empty state
(`healthWidget.empty` "No upcoming appointments") plus a link to `/dashboard/health`.

**Requested (health agent / backend):** A `public` view or RPC returning the
authenticated user's next upcoming appointment (datetime, provider, specialty),
RLS-scoped to the user. Dashboard will then render it with a real empty fallback.

---

## 3. Buddy match source (BuddyWidget)

**Need:** BuddyWidget previously showed a hardcoded buddy ("Aziza R. ● Online").
No `public.buddy_matches` table/view is reachable for the dashboard.

**Meanwhile (shipped):** BuddyWidget renders an honest empty state
(`buddyWidget.empty`) plus a "Find a buddy" link to `/dashboard/social`.

**Requested (social/community agent / backend):** A `public` view/RPC for the
user's active buddy match (display name, presence). Dashboard will render it with
the existing empty/CTA fallback.

---

## 4. Notification/privacy/interface settings store (SettingsPage) — RESOLVED locally

Originally these were written to `auth.user_metadata`. The deployed
`save_my_accessibility_prefs(prefs jsonb)` RPC maps ONLY the typed
`accessibility.user_preferences` columns and would clobber assistive-tech data if
reused for dashboard prefs. **Resolution:** the dashboard now persists its
notification/privacy/interface bag in the user-owned
`user_profiles.accessibility_settings -> 'dashboard'` jsonb key (merge-preserving
other keys). Granular assistive-tech prefs remain owned by `/dashboard/accessibility`
and its `get_my_accessibility_prefs` / `save_my_accessibility_prefs` RPC pair.

No backend change required, but if a dedicated `dashboard_user_settings` table is
ever introduced, migrate the `accessibility_settings.dashboard` bag into it.

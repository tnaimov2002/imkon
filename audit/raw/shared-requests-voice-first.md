# Shared Requests — voice-first

Feature owner: voice-first agent. These items touch shared schema / RPCs / other
feature folders that are outside this agent's file ownership. The feature ships
with feature-detect fallbacks so nothing is broken while these are pending.

---

## 1. Persist voice preferences in `accessibility.user_preferences` (DB migration)

### Problem
`save_my_accessibility_prefs(prefs jsonb)` currently maps a fixed set of
accessibility columns and **silently drops** any voice-specific keys. The
`accessibility.user_preferences` table (and the `public.acc_user_preferences`
view) have **no** voice columns and **no** generic `prefs` jsonb column. So the
voice persona / speech rate / `trainingCompleted` / `voiceFirstEnabled` /
`tts_tier` / `confirmActions` cannot be persisted server-side today.

The `202604220001300_voice_first_schema.sql` migration tried to add voice columns
to a `public.accessibility_preferences` table, but the live prefs actually live
in `accessibility.user_preferences` (different schema/table), so those columns
were never added there.

### Current fallback (already shipped, additive, honest)
`apps/web/src/features/voice-first/voicePrefsApi.ts`:
- **Writes** the full voice payload to `save_my_accessibility_prefs` (forward-
  compatible: the RPC ignores unknown keys today, will persist them once the
  columns exist).
- **Mirrors** voice prefs to `localStorage` (`imkon_voice_prefs`) so calibration
  + `trainingCompleted` genuinely persist across reloads on the client right now.
- **Reads** voice keys back from the RPC when present (feature-detect: accepts
  either flat `voice_*` columns or a nested `voice` object), else uses the
  localStorage mirror, else `DEFAULT_VOICE_PREFS`.

### Requested change (migration — needs DB owner)
Add voice columns to `accessibility.user_preferences` and extend the two RPCs to
read/write them. Suggested columns (match the package `VoicePreferences` type):

```sql
ALTER TABLE accessibility.user_preferences
  ADD COLUMN IF NOT EXISTS voice_first_enabled     boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS wake_word_enabled       boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS voice_personality       text          DEFAULT 'malika',
  ADD COLUMN IF NOT EXISTS voice_speech_rate       numeric(3,2)  DEFAULT 1.0,
  ADD COLUMN IF NOT EXISTS tts_tier                text          DEFAULT 'browser',
  ADD COLUMN IF NOT EXISTS voice_confirm_actions   boolean       DEFAULT true,
  ADD COLUMN IF NOT EXISTS voice_training_completed boolean      DEFAULT false;
```

Then, inside `public.save_my_accessibility_prefs(prefs jsonb)`, add to the
INSERT column list + VALUES + ON CONFLICT SET:

```sql
voice_first_enabled      = COALESCE((prefs->>'voice_first_enabled')::boolean, false),
wake_word_enabled        = COALESCE((prefs->>'wake_word_enabled')::boolean, false),
voice_personality        = COALESCE(prefs->>'voice_personality', 'malika'),
voice_speech_rate        = COALESCE((prefs->>'voice_speech_rate')::numeric, 1.0),
tts_tier                 = COALESCE(prefs->>'tts_tier', 'browser'),
voice_confirm_actions    = COALESCE((prefs->>'voice_confirm_actions')::boolean, true),
voice_training_completed = COALESCE((prefs->>'voice_training_completed')::boolean, false)
```

`get_my_accessibility_prefs()` already returns `to_jsonb(p)` of the row, so once
the columns exist they are returned automatically — `voicePrefsApi.extractVoicePrefsFromRow`
picks up the flat `voice_*` keys with no further change.

No client change required after this lands; the feature-detect read/write keeps
working and gains true cross-device persistence.

---

## 2. Page-side consumption of voice intents (other feature folders)

### Problem
Module command presets in `moduleCommands.ts` for `form_fill` / `filter`
intents (enroll / apply / appointment / remote-filter) had `defaultTarget: null`
and no `action`, so they were advertised in the help panel but did nothing
(the owning pages use internal screen state and never subscribe to the matched
voice intent). They have been **removed from the catalog** (honest catalog) for
now.

### Requested change (page owners)
To restore these as real commands, the owning pages should consume the relevant
intent and trigger the real UI, e.g. in `EmploymentPage` / `EducationPage` /
`HealthPage` register commands **with an `action`** that switches the screen or
opens the real form:

```tsx
useVoiceCommands([
  {
    id: 'emp-apply', patterns: ['ariza topshirish'], keywords: ['ariza'],
    intentType: 'form_fill', defaultTarget: null,
    activeRoutes: ['/dashboard/employment*'],
    description: '...', emoji: '📄', category: 'forms', priority: 7,
    action: () => setScreen('apply_form'), // real screen switch
  },
], '/dashboard/employment');
```

Once a page provides a real `action`, re-add the command (or define it inline on
that page). The provider already dispatches `cmd.action` for registered commands,
and the global `executeIntent` fallback starts the real `VoiceFormFiller` for any
unhandled `form_fill` intent (which now performs a genuine `form.requestSubmit()`).

---

## 3. (Optional) `voice-intent-classify` edge function for AI fallback

The `IntentClassifier` is local-only. A `voice-intent-classify` edge function
exists in the repo per the supabase audit but is not wired in. If higher-accuracy
disambiguation is desired for low-confidence transcripts, the provider could call
it as a fallback. Not required for the current scope; noted for completeness.
Deploy/owner action only — no client code added for this.

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users, HandHeart, Scale, Heart, MessageSquare, Send,
  Loader2, ThumbsUp, Clock, CheckCircle, ArrowRight,
  Plus, Shield, AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

/* ── Types ── */
interface Campaign {
  id: string;
  title: string;
  description_md: string | null;
  goal_amount_uzs: number;
  raised_amount_uzs: number;
  category: string;
  is_verified: boolean;
  progress_pct: number;
  donor_count: number;
  expires_at: string;
}

interface CommunityPost {
  id: string;
  title: string;
  content_md: string;
  category: string;
  upvotes: number;
  created_at: string;
  author_name: string;
}

type TabId = 'volunteer' | 'campaigns' | 'legal' | 'forum';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'volunteer', label: "Ko'ngilli yordam", icon: HandHeart },
  { id: 'campaigns', label: 'Xayriya', icon: Heart },
  { id: 'legal', label: 'Huquqiy maslahat', icon: Scale },
  { id: 'forum', label: 'Forum', icon: MessageSquare },
];

const CAMPAIGN_CATEGORY: Record<string, string> = {
  medical: '🏥 Tibbiy',
  equipment: '♿ Jihozlar',
  education: '📚 Ta\'lim',
  housing: '🏠 Uy-joy',
};

const POST_CATEGORY: Record<string, string> = {
  legal: '⚖️ Huquqiy',
  career: '💼 Karera',
  education: '📚 Ta\'lim',
  health: '🏥 Sog\'liq',
  daily_life: '🏠 Kundalik',
};

const REQUEST_TYPES = [
  { value: 'transport', label: "🚗 Transport yordami" },
  { value: 'shopping', label: "🛒 Xarid qilish" },
  { value: 'companionship', label: "🤝 Hamrohlik" },
  { value: 'home_repair', label: "🔧 Uy ta'mirlash" },
  { value: 'interpretation', label: "🤟 Tarjima (imo-ishora)" },
  { value: 'medical_escort', label: "🏥 Shifokorga kuzatish" },
  { value: 'other', label: "📋 Boshqa" },
];

function formatMoney(amount: number): string {
  return (amount / 1_000_000).toFixed(1) + ' mln';
}

export function SocialSupportPage() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('volunteer');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);

  // Dialogs
  const requestDialog = useDialog();
  const legalDialog = useDialog();
  const postDialog = useDialog();

  // Form states
  const [reqType, setReqType] = useState('transport');
  const [reqDesc, setReqDesc] = useState('');
  const [reqLocation, setReqLocation] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqSuccess, setReqSuccess] = useState(false);

  const [legalTopic, setLegalTopic] = useState('');
  const [legalQuestion, setLegalQuestion] = useState('');
  const [legalSubmitting, setLegalSubmitting] = useState(false);
  const [legalSuccess, setLegalSuccess] = useState(false);

  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState('daily_life');
  const [postAnonymous, setPostAnonymous] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);

  // Fetch campaigns
  useEffect(() => {
    if (activeTab !== 'campaigns') return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data } = await (supabase.rpc as any)('list_campaigns', { p_limit: 20 });
        if (!cancelled && Array.isArray(data)) setCampaigns(data as Campaign[]);
      } catch (err) { console.error(err); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [activeTab]);

  // Fetch forum posts
  useEffect(() => {
    if (activeTab !== 'forum') return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data } = await (supabase.rpc as any)('list_community_posts', { p_limit: 20 });
        if (!cancelled && Array.isArray(data)) setPosts(data as CommunityPost[]);
      } catch (err) { console.error(err); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [activeTab]);

  // Submit assistance request
  const handleSubmitRequest = useCallback(async () => {
    setReqSubmitting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('submit_assistance_request', {
        p_type: reqType, p_description: reqDesc, p_location: reqLocation || null,
      });
      if (!error) { setReqSuccess(true); setTimeout(() => { requestDialog.close(); setReqSuccess(false); setReqDesc(''); setReqLocation(''); }, 2000); }
    } catch (err) { console.error(err); }
    finally { setReqSubmitting(false); }
  }, [reqType, reqDesc, reqLocation, requestDialog]);

  // Submit legal question
  const handleSubmitLegal = useCallback(async () => {
    setLegalSubmitting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('submit_legal_question', {
        p_topic: legalTopic, p_question: legalQuestion,
      });
      if (!error) { setLegalSuccess(true); setTimeout(() => { legalDialog.close(); setLegalSuccess(false); setLegalTopic(''); setLegalQuestion(''); }, 2000); }
    } catch (err) { console.error(err); }
    finally { setLegalSubmitting(false); }
  }, [legalTopic, legalQuestion, legalDialog]);

  // Submit community post
  const handleSubmitPost = useCallback(async () => {
    setPostSubmitting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('create_community_post', {
        p_title: postTitle, p_content: postContent, p_category: postCategory, p_anonymous: postAnonymous,
      });
      if (!error) { setPostSuccess(true); setTimeout(() => { postDialog.close(); setPostSuccess(false); setPostTitle(''); setPostContent(''); }, 2000); }
    } catch (err) { console.error(err); }
    finally { setPostSubmitting(false); }
  }, [postTitle, postContent, postCategory, postAnonymous, postDialog]);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Users className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.social')}
        </h1>
        <p className="text-gray-500 mt-1">Ko'ngillilar, xayriya va huquqiy yordam</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
              activeTab === id
                ? 'bg-white text-[#0050b3] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB: Volunteer */}
      {activeTab === 'volunteer' && (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-50 shrink-0">
                  <HandHeart className="h-8 w-8 text-amber-600" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900">Ko'ngilli yordam so'rash</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Transport, xarid, hamrohlik, uy ta'mirlash yoki imo-ishora tarjimasi uchun ko'ngillilardan yordam so'rang
                  </p>
                  <Button className="mt-4" onClick={requestDialog.open}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    So'rov yuborish
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-green-50 shrink-0">
                  <Heart className="h-8 w-8 text-green-600" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900">Ko'ngilli bo'lish</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    O'z vaqtingiz va ko'nikmalaringiz bilan boshqalarga yordam bering. Barcha ko'ngillilar tekshiruvdan o'tkaziladi.
                  </p>
                  <Button className="mt-4" variant="outline">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Ro'yxatdan o'tish
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
              <div className="text-2xl font-bold text-amber-600">127</div>
              <div className="text-xs text-gray-500 mt-1">Faol ko'ngillilar</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
              <div className="text-2xl font-bold text-green-600">342</div>
              <div className="text-xs text-gray-500 mt-1">Bajarilgan so'rovlar</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
              <div className="text-2xl font-bold text-[#0050b3]">4.8</div>
              <div className="text-xs text-gray-500 mt-1">O'rtacha baho</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Campaigns */}
      {activeTab === 'campaigns' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" /></div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12"><Heart className="h-12 w-12 mx-auto text-gray-300 mb-4" /><p className="text-gray-500">Hozircha kampaniya yo'q</p></div>
          ) : (
            campaigns.map((c) => (
              <Card key={c.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{c.title}</h3>
                        {c.is_verified && <Badge variant="success">✓ Tasdiqlangan</Badge>}
                      </div>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        {CAMPAIGN_CATEGORY[c.category] ?? c.category}
                      </span>
                    </div>
                    <Button variant="outline" size="sm">
                      <Heart className="h-4 w-4 text-red-500" aria-hidden="true" />
                      Homiylik
                    </Button>
                  </div>
                  {c.description_md && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{c.description_md}</p>
                  )}
                  {/* Progress bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-900">{formatMoney(c.raised_amount_uzs)} so'm</span>
                      <span className="text-gray-500">maqsad: {formatMoney(c.goal_amount_uzs)} so'm</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full transition-all"
                        style={{ width: `${Math.min(c.progress_pct, 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{c.progress_pct}% yig'ildi</span>
                      <span>{c.donor_count} homiy</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB: Legal */}
      {activeTab === 'legal' && (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-blue-50 shrink-0">
                  <Scale className="h-8 w-8 text-blue-600" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900">Bepul huquqiy maslahat</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Nogironligi bo'lgan shaxslar uchun bepul huquqiy konsultatsiya. Mehnat huquqi, ijtimoiy himoya, ta'lim huquqlari va boshqa masalalar.
                  </p>
                  <Button className="mt-4" onClick={legalDialog.open}>
                    <Scale className="h-4 w-4" aria-hidden="true" />
                    Savol yuborish
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <h3 className="text-base font-semibold text-gray-900">Ko'p so'raladigan mavzular</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: 'Mehnat huquqlari', desc: 'Kvota, ish sharoitlari, ishdan bo\'shatish himoyasi', icon: '⚖️' },
              { title: 'Ijtimoiy nafaqalar', desc: 'Nogironlik nafaqasi, pensiya, subsidiyalar', icon: '💰' },
              { title: 'Ta\'lim huquqlari', desc: 'Inklyuziv ta\'lim, maxsus dasturlar', icon: '📚' },
              { title: 'Transport va qulay muhit', desc: 'Imkoniyatli transport, rampa, lift', icon: '🚌' },
              { title: 'Tibbiy xizmatlar', desc: 'Bepul tibbiy yordam, reabilitatsiya', icon: '🏥' },
              { title: 'Uy-joy huquqlari', desc: 'Uy-joy navbati, moslashtirilgan uy-joy', icon: '🏠' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 transition-colors cursor-pointer">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Forum */}
      {activeTab === 'forum' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">Jamiyat forumi</h3>
            <Button size="sm" onClick={postDialog.open}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Yangi mavzu
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" /></div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12"><MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-4" /><p className="text-gray-500">Hozircha postlar yo'q</p></div>
          ) : (
            posts.map((p) => {
              const daysAgo = Math.floor((Date.now() - new Date(p.created_at).getTime()) / 86_400_000);
              return (
                <Card key={p.id} interactive>
                  <CardContent className="pt-5">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-gray-100 shrink-0 mt-0.5">
                        <MessageSquare className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">{p.title}</h4>
                        <p className="text-xs text-gray-500 line-clamp-2 mb-2">{p.content_md}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                          <span>{p.author_name}</span>
                          <span>{daysAgo === 0 ? 'Bugun' : `${daysAgo} kun oldin`}</span>
                          <span className="px-1.5 py-0.5 bg-gray-100 rounded-full">
                            {POST_CATEGORY[p.category] ?? p.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-400 shrink-0">
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        {p.upvotes}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* ══════════ DIALOGS ══════════ */}

      {/* Volunteer Request Dialog */}
      <Dialog isOpen={requestDialog.isOpen} onClose={requestDialog.close} title="Ko'ngilli yordam so'rash" size="lg">
        <div className="space-y-4">
          {reqSuccess ? (
            <div className="text-center py-6">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-3" />
              <p className="font-semibold text-gray-900">So'rov yuborildi!</p>
              <p className="text-sm text-gray-500 mt-1">Ko'ngilli topilganda sizga xabar beramiz</p>
            </div>
          ) : (
            <>
              <Select label="Yordam turi" value={reqType} onChange={(e) => setReqType(e.target.value)} options={REQUEST_TYPES} />
              <Textarea label="Batafsil tavsiflang" placeholder="Qanday yordam kerak? Qachon va qayerda?" value={reqDesc} onChange={(e) => setReqDesc(e.target.value)} rows={4} />
              <Input label="Manzil (ixtiyoriy)" placeholder="Toshkent, Chilonzor..." value={reqLocation} onChange={(e) => setReqLocation(e.target.value)} />
              <div className="flex gap-3">
                <Button onClick={handleSubmitRequest} isLoading={reqSubmitting} disabled={reqSubmitting || !reqDesc.trim()} className="flex-1">
                  <Send className="h-4 w-4" />Yuborish
                </Button>
                <Button variant="outline" onClick={requestDialog.close} className="flex-1">Bekor qilish</Button>
              </div>
            </>
          )}
        </div>
      </Dialog>

      {/* Legal Question Dialog */}
      <Dialog isOpen={legalDialog.isOpen} onClose={legalDialog.close} title="Huquqiy savol yuborish" size="lg">
        <div className="space-y-4">
          {legalSuccess ? (
            <div className="text-center py-6">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-3" />
              <p className="font-semibold text-gray-900">Savol yuborildi!</p>
              <p className="text-sm text-gray-500 mt-1">Huquqshunos 24 soat ichida javob beradi</p>
            </div>
          ) : (
            <>
              <Input label="Mavzu" placeholder="Masalan: Mehnat huquqlari, Nafaqalar..." value={legalTopic} onChange={(e) => setLegalTopic(e.target.value)} />
              <Textarea label="Savolingiz" placeholder="Batafsil yozing. Holatni va nimaga qiziqayotganingizni tushuntiring." value={legalQuestion} onChange={(e) => setLegalQuestion(e.target.value)} rows={5} />
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
                <Shield className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">Barcha ma'lumotlar maxfiy saqlanadi va faqat huquqshunos ko'radi</p>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSubmitLegal} isLoading={legalSubmitting} disabled={legalSubmitting || !legalTopic.trim() || !legalQuestion.trim()} className="flex-1">
                  <Send className="h-4 w-4" />Yuborish
                </Button>
                <Button variant="outline" onClick={legalDialog.close} className="flex-1">Bekor qilish</Button>
              </div>
            </>
          )}
        </div>
      </Dialog>

      {/* New Post Dialog */}
      <Dialog isOpen={postDialog.isOpen} onClose={postDialog.close} title="Yangi mavzu ochish" size="lg">
        <div className="space-y-4">
          {postSuccess ? (
            <div className="text-center py-6">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-3" />
              <p className="font-semibold text-gray-900">Mavzu yaratildi!</p>
              <p className="text-sm text-gray-500 mt-1">Moderatsiyadan keyin ko'rinadi</p>
            </div>
          ) : (
            <>
              <Input label="Mavzu sarlavhasi" placeholder="Savolni qisqa yozing" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} />
              <Textarea label="Batafsil" placeholder="Tajribangizni yozing, savol bering yoki maslahat so'rang..." value={postContent} onChange={(e) => setPostContent(e.target.value)} rows={5} />
              <Select label="Kategoriya" value={postCategory} onChange={(e) => setPostCategory(e.target.value)}
                options={Object.entries(POST_CATEGORY).map(([v, l]) => ({ value: v, label: l }))} />
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={postAnonymous} onChange={(e) => setPostAnonymous(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#0050b3]" />
                <span className="text-sm text-gray-700">Anonim yuborish</span>
              </label>
              <div className="flex gap-3">
                <Button onClick={handleSubmitPost} isLoading={postSubmitting} disabled={postSubmitting || !postTitle.trim() || !postContent.trim()} className="flex-1">
                  <Plus className="h-4 w-4" />Yaratish
                </Button>
                <Button variant="outline" onClick={postDialog.close} className="flex-1">Bekor qilish</Button>
              </div>
            </>
          )}
        </div>
      </Dialog>
    </div>
  );
}

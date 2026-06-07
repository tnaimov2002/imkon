/**
 * ParentCommunity — Support community for parents of children with disabilities
 */
import { useState } from 'react';
import { ArrowLeft, MessageCircle, Heart, Calendar, Users, ChevronRight, ThumbsUp, Clock } from 'lucide-react';

interface ParentCommunityProps {
  onBack: () => void;
}

interface ForumPost {
  id: string;
  author: string;
  title: string;
  preview: string;
  category: string;
  likes: number;
  replies: number;
  timeAgo: string;
}

interface SupportGroup {
  id: string;
  name: string;
  members: number;
  description: string;
  emoji: string;
  nextMeeting?: string;
}

const DEMO_POSTS: ForumPost[] = [
  {
    id: '1', author: 'Nilufar M.', title: "Logoped qidiryapman — Toshkentda kim yaxshi?",
    preview: "O'g'lim 3 yoshda, hali gapirmayapti. Yaxshi logoped tavsiya qilsangiz...",
    category: 'Maslahat', likes: 12, replies: 8, timeAgo: '2 soat oldin',
  },
  {
    id: '2', author: 'Sardor K.', title: "ABA terapiya tajribamiz — 6 oylik natijalar",
    preview: "Begona odamlarga bog'lanishdan qo'rqadigan qizimiz endi do'stlashmoqda...",
    category: 'Tajriba', likes: 34, replies: 15, timeAgo: '5 soat oldin',
  },
  {
    id: '3', author: 'Madina R.', title: "Inklyuziv maktabga o'tish — qanday bosqichlar?",
    preview: "Maxsus maktabdan oddiy maktabga o'tkazmoqchimiz. Qanday hujjatlar kerak?",
    category: "Ta'lim", likes: 8, replies: 11, timeAgo: '1 kun oldin',
  },
  {
    id: '4', author: 'Aziza T.', title: "Serebral falajli bolalar uchun mashqlar",
    preview: "Fizioterapevtimiz bergan uyda qilinadigan mashqlarni ulashyapman...",
    category: 'Mashqlar', likes: 45, replies: 22, timeAgo: '2 kun oldin',
  },
];

const DEMO_GROUPS: SupportGroup[] = [
  {
    id: '1', name: 'Autizm spektri — ota-onalar', members: 156,
    description: "Autizm spektri buzilishi bor bolalar ota-onalari uchun qo'llab-quvvatlash guruhi.",
    emoji: '🧩', nextMeeting: '26-Aprel, 18:00',
  },
  {
    id: '2', name: "Daun sindromi oilalari", members: 83,
    description: "Tajriba almashish va bir-birini qo'llab-quvvatlash.",
    emoji: '💛', nextMeeting: '28-Aprel, 17:00',
  },
  {
    id: '3', name: "Eshitishi zaif bolalar", members: 67,
    description: "Eshitish apparatlari, kohlear implant va imo-ishora tili haqida.",
    emoji: '👂',
  },
  {
    id: '4', name: "Serebral falaj guruhi", members: 112,
    description: "Fizioterapiya, reabilitatsiya va kundalik parvarish tajribalari.",
    emoji: '💪', nextMeeting: '30-Aprel, 19:00',
  },
];

export function ParentCommunity({ onBack }: ParentCommunityProps) {
  const [activeTab, setActiveTab] = useState<'forum' | 'groups'>('forum');

  return (
    <div className="bolalar-community">
      {/* Header */}
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="bolalar-section-title">Ota-onalar hamjamiyati</h1>
          <p className="bolalar-section-subtitle">Siz yolg'iz emassiz</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bolalar-tabs">
        <button
          className={`bolalar-tab ${activeTab === 'forum' ? 'bolalar-tab--active' : ''}`}
          onClick={() => setActiveTab('forum')}
        >
          <MessageCircle className="h-4 w-4" />
          Forum ({DEMO_POSTS.length})
        </button>
        <button
          className={`bolalar-tab ${activeTab === 'groups' ? 'bolalar-tab--active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          <Users className="h-4 w-4" />
          Guruhlar ({DEMO_GROUPS.length})
        </button>
      </div>

      {/* Forum Posts */}
      {activeTab === 'forum' && (
        <div className="bolalar-forum">
          {DEMO_POSTS.map((post) => (
            <div key={post.id} className="bolalar-forum-post">
              <div className="bolalar-forum-post__header">
                <div className="bolalar-forum-post__avatar">
                  {post.author.charAt(0)}
                </div>
                <div>
                  <span className="bolalar-forum-post__author">{post.author}</span>
                  <span className="bolalar-forum-post__time">
                    <Clock className="h-3 w-3" /> {post.timeAgo}
                  </span>
                </div>
                <span className="bolalar-forum-post__category">{post.category}</span>
              </div>
              <h3 className="bolalar-forum-post__title">{post.title}</h3>
              <p className="bolalar-forum-post__preview">{post.preview}</p>
              <div className="bolalar-forum-post__actions">
                <button className="bolalar-forum-action">
                  <ThumbsUp className="h-4 w-4" />
                  {post.likes}
                </button>
                <button className="bolalar-forum-action">
                  <MessageCircle className="h-4 w-4" />
                  {post.replies} javob
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Support Groups */}
      {activeTab === 'groups' && (
        <div className="bolalar-groups">
          {DEMO_GROUPS.map((group) => (
            <div key={group.id} className="bolalar-group-card">
              <div className="bolalar-group-card__emoji">{group.emoji}</div>
              <div className="bolalar-group-card__content">
                <h3 className="bolalar-group-card__name">{group.name}</h3>
                <p className="bolalar-group-card__desc">{group.description}</p>
                <div className="bolalar-group-card__meta">
                  <span><Users className="h-3.5 w-3.5" /> {group.members} a'zo</span>
                  {group.nextMeeting && (
                    <span className="bolalar-group-card__meeting">
                      <Calendar className="h-3.5 w-3.5" />
                      Keyingi uchrashuv: {group.nextMeeting}
                    </span>
                  )}
                </div>
              </div>
              <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm">
                Qo'shilish
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * FamilyMembers — Manage family members with roles and permissions
 *
 * Features:
 * - Add/edit/remove family members
 * - Assign roles: guardian, caregiver, family_head, member, child
 * - Permission control per member
 * - Invite via link/code
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Plus, UserPlus, Shield, Crown, Heart, Baby, User, MoreVertical, X, Check, Copy, Link2 } from 'lucide-react';

interface FamilyMembersProps {
  onBack: () => void;
}

type MemberRole = 'guardian' | 'caregiver' | 'family_head' | 'member' | 'child';

interface FamilyMember {
  id: string;
  name: string;
  role: MemberRole;
  avatar?: string;
  email?: string;
  phone?: string;
  relationship: string;
  joinedAt: string;
  isOnline: boolean;
}

const ROLE_CONFIG: Record<MemberRole, { label: string; icon: typeof Shield; color: string }> = {
  guardian: { label: 'Vasiy', icon: Shield, color: '#0050b3' },
  caregiver: { label: 'Parvarishlovchi', icon: Heart, color: '#16a34a' },
  family_head: { label: 'Oila boshlig\'i', icon: Crown, color: '#d97706' },
  member: { label: 'A\'zo', icon: User, color: '#6b7280' },
  child: { label: 'Bola', icon: Baby, color: '#8b5cf6' },
};

// Demo data
const DEMO_MEMBERS: FamilyMember[] = [
  {
    id: '1',
    name: 'Toshmatov Tohir',
    role: 'family_head',
    email: 'tohir@email.com',
    relationship: 'O\'zim',
    joinedAt: '2026-01-15',
    isOnline: true,
  },
];

export function FamilyMembers({ onBack }: FamilyMembersProps) {
  const { t } = useTranslation();
  const [members, setMembers] = useState<FamilyMember[]>(DEMO_MEMBERS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);

  // New member form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<MemberRole>('member');
  const [newRelationship, setNewRelationship] = useState('');

  const handleAddMember = useCallback(() => {
    if (!newName.trim()) return;
    const member: FamilyMember = {
      id: Date.now().toString(),
      name: newName.trim(),
      role: newRole,
      relationship: newRelationship.trim() || 'A\'zo',
      joinedAt: new Date().toISOString().split('T')[0] ?? '',
      isOnline: false,
    };
    setMembers((prev) => [...prev, member]);
    setNewName('');
    setNewRole('member');
    setNewRelationship('');
    setShowAddForm(false);
  }, [newName, newRole, newRelationship]);

  const handleCopyInvite = useCallback(() => {
    navigator.clipboard.writeText('https://imkon.uz/oila/invite/ABC123').then(() => {
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    });
  }, []);

  const removeMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return (
    <div className="oila-members">
      {/* Header */}
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="oila-section-title">Oila a'zolari</h1>
          <p className="oila-section-subtitle">{members.length} a'zo ro'yxatda</p>
        </div>
        <div className="oila-section-actions">
          <button className="oila-btn oila-btn--outline" onClick={() => setShowInvite(true)}>
            <Link2 className="h-4 w-4" />
            Taklif qilish
          </button>
          <button className="oila-btn oila-btn--primary" onClick={() => setShowAddForm(true)}>
            <Plus className="h-4 w-4" />
            A'zo qo'shish
          </button>
        </div>
      </div>

      {/* Members Grid */}
      <div className="oila-members__grid">
        {members.map((member) => {
          const roleConfig = ROLE_CONFIG[member.role];
          const RoleIcon = roleConfig.icon;
          return (
            <div key={member.id} className="oila-member-card">
              <div className="oila-member-card__header">
                <div className="oila-member-card__avatar" style={{ borderColor: roleConfig.color }}>
                  {member.name.charAt(0).toUpperCase()}
                  {member.isOnline && <span className="oila-member-card__online" />}
                </div>
                <button
                  className="oila-member-card__menu"
                  onClick={() => removeMember(member.id)}
                  aria-label="O'chirish"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="oila-member-card__name">{member.name}</h3>
              <p className="oila-member-card__relationship">{member.relationship}</p>
              <div className="oila-member-card__role" style={{ color: roleConfig.color, backgroundColor: `${roleConfig.color}15` }}>
                <RoleIcon className="h-3.5 w-3.5" />
                {roleConfig.label}
              </div>
              <p className="oila-member-card__date">Qo'shilgan: {member.joinedAt}</p>
            </div>
          );
        })}

        {/* Add Member Card */}
        <button
          className="oila-member-card oila-member-card--add"
          onClick={() => setShowAddForm(true)}
          aria-label="Yangi a'zo qo'shish"
        >
          <UserPlus className="h-8 w-8" />
          <span>Yangi a'zo qo'shish</span>
        </button>
      </div>

      {/* Add Member Modal */}
      {showAddForm && (
        <div className="oila-modal-backdrop" onClick={() => setShowAddForm(false)}>
          <div className="oila-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="A'zo qo'shish">
            <div className="oila-modal__header">
              <h2>Yangi oila a'zosini qo'shish</h2>
              <button onClick={() => setShowAddForm(false)} aria-label="Yopish">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="oila-modal__body">
              <div className="oila-form-group">
                <label htmlFor="member-name">Ism familiya</label>
                <input
                  id="member-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Masalan: Nodira Toshmatova"
                  className="oila-input"
                  autoFocus
                />
              </div>
              <div className="oila-form-group">
                <label htmlFor="member-role">Rol</label>
                <div className="oila-role-selector">
                  {(Object.entries(ROLE_CONFIG) as [MemberRole, typeof ROLE_CONFIG[MemberRole]][]).map(([key, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={key}
                        className={`oila-role-option ${newRole === key ? 'oila-role-option--active' : ''}`}
                        onClick={() => setNewRole(key)}
                        style={newRole === key ? { borderColor: config.color, color: config.color } : {}}
                      >
                        <Icon className="h-4 w-4" />
                        {config.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="oila-form-group">
                <label htmlFor="member-relation">Qarindoshlik</label>
                <input
                  id="member-relation"
                  type="text"
                  value={newRelationship}
                  onChange={(e) => setNewRelationship(e.target.value)}
                  placeholder="Masalan: Turmush o'rtog'im, Onam, O'g'lim"
                  className="oila-input"
                />
              </div>
            </div>
            <div className="oila-modal__footer">
              <button className="oila-btn oila-btn--outline" onClick={() => setShowAddForm(false)}>Bekor qilish</button>
              <button className="oila-btn oila-btn--primary" onClick={handleAddMember} disabled={!newName.trim()}>
                <Check className="h-4 w-4" />
                Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {showInvite && (
        <div className="oila-modal-backdrop" onClick={() => setShowInvite(false)}>
          <div className="oila-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Taklif qilish">
            <div className="oila-modal__header">
              <h2>Oilaga taklif qilish</h2>
              <button onClick={() => setShowInvite(false)} aria-label="Yopish">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="oila-modal__body">
              <p className="oila-invite-desc">
                Bu havola orqali oilangizga yangi a'zo qo'shishingiz mumkin. 
                Havola 7 kun davomida amal qiladi.
              </p>
              <div className="oila-invite-link">
                <code>https://imkon.uz/oila/invite/ABC123</code>
                <button className="oila-btn oila-btn--sm" onClick={handleCopyInvite}>
                  {inviteCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {inviteCopied ? 'Nusxalandi!' : 'Nusxalash'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

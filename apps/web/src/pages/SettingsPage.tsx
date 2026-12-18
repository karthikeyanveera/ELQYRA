import React, { useState } from 'react';
import { profileUpdateSchema } from '@elqyra/shared';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest, getErrorMessage } from '../lib/api';
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  Field,
  PageHeader,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { setLang } = useI18n();
  const { pushToast } = useToast();
  const sp = user?.studentProfile;

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [targetRole, setTargetRole] = useState(sp?.targetRole || 'Full-Stack Java Developer');
  const [cgpa, setCgpa] = useState(sp?.cgpa ?? 8.0);
  const [activeBacklogs, setActiveBacklogs] = useState(sp?.activeBacklogs ?? 0);
  const [githubUsername, setGithubUsername] = useState(sp?.githubUsername || '');
  const [bio, setBio] = useState(sp?.bio || '');
  const [language, setLanguage] = useState<'en' | 'ta'>((user?.language as 'en' | 'ta') || 'en');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      fullName: fullName.trim(),
      language,
      ...(user?.role === 'STUDENT'
        ? {
            targetRole: targetRole.trim(),
            cgpa: Number(cgpa),
            activeBacklogs: Number(activeBacklogs),
            githubUsername: githubUsername.trim(),
            bio: bio.trim(),
          }
        : {}),
    };

    const parsed = profileUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Check profile inputs.');
      return;
    }

    setSaving(true);
    try {
      await apiRequest('/users/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(parsed.data),
      });
      setLang(language);
      await refreshUser();
      pushToast({ title: 'Profile and preferences saved', type: 'success' });
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Profile & Preferences"
        description="Students can correct inaccurate academic or career details; academic edits are flagged for college verification."
      />

      {formError && <ErrorBanner title="Profile update failed" message={formError} />}

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClassName}
              />
            </Field>
            <Field label="Interface Language">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ta')}
                className={inputClassName}
              >
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </Field>
          </div>

          {user?.role === 'STUDENT' && (
            <>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Student Academic & Career Profile
                </span>
                <Badge variant={sp?.academicVerified ? 'emerald' : 'amber'}>
                  {sp?.academicVerified ? 'Verified by College' : 'Pending Verification'}
                </Badge>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Target Role">
                  <input
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className={inputClassName}
                  />
                </Field>
                <Field label="CGPA (0–10)">
                  <input
                    type="number"
                    step="0.01"
                    value={cgpa}
                    onChange={(e) => setCgpa(Number(e.target.value))}
                    className={inputClassName}
                  />
                </Field>
                <Field label="Active Backlogs">
                  <input
                    type="number"
                    value={activeBacklogs}
                    onChange={(e) => setActiveBacklogs(Number(e.target.value))}
                    className={inputClassName}
                  />
                </Field>
              </div>

              <Field label="GitHub Username">
                <input
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  className={inputClassName}
                />
              </Field>
              <Field label="Bio">
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className={inputClassName}
                />
              </Field>
            </>
          )}

          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

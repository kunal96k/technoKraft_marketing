import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Edit3 } from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  validateProfileEditForm,
  type ValidationErrors,
} from '../../utils/validation';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { UserProfileAvatar } from './UserProfileDropdown';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSave: (updated: UserProfile) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<UserProfile>(user);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(user);
      setErrors({});
      setIsEditing(false);
      setIsSaving(false);
    }
  }, [isOpen, user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateProfileEditForm({
      fullName: form.fullName,
      username: form.username,
      email: form.email,
      mobile: form.mobile,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    window.setTimeout(() => {
      setIsSaving(false);
      onSave({
        ...form,
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
      });
      setIsEditing(false);
      onClose();
    }, 350);
  };

  const handleCancelEdit = () => {
    setForm(user);
    setErrors({});
    setIsEditing(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Profile"
      subtitle="Manage your TechnoKraft Marketing Hub account details"
      size="lg"
      mobileSheet={true}
      footer={
        isEditing ? (
          <div
            key="profile-footer-edit"
            className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"
          >
            <Button
              key="btn-cancel-edit"
              variant="outline"
              size="md"
              onClick={handleCancelEdit}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              key="btn-save-changes"
              type="submit"
              form="tk-profile-form"
              variant="primary"
              size="md"
              loading={isSaving}
            >
              Save Changes
            </Button>
          </div>
        ) : (
          <div
            key="profile-footer-view"
            className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between"
          >
            <Button
              key="btn-close-profile"
              variant="outline"
              size="md"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              key="btn-edit-profile"
              variant="primary"
              size="md"
              leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-6">
        {/* Avatar & Identity Header */}
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <UserProfileAvatar user={form} sizeClass="h-16 w-16" />
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                {form.fullName}
              </h3>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                @{form.username} · {form.role}
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Account Status: {form.status}</span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              aria-label="Upload new profile photo"
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Camera className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Change Photo
            </Button>
          </div>
        </div>

        {/* Form / Read-only Details */}
        {isEditing ? (
          <form
            id="tk-profile-form"
            onSubmit={handleSave}
            noValidate
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Input
              label="Full Name"
              required
              placeholder="Enter your full name"
              value={form.fullName}
              error={errors.fullName}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, fullName: e.target.value }));
                setErrors((prev) => ({ ...prev, fullName: '' }));
              }}
            />
            <Input
              label="Username"
              required
              placeholder="Enter your username"
              value={form.username}
              error={errors.username}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, username: e.target.value }));
                setErrors((prev) => ({ ...prev, username: '' }));
              }}
            />
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="Enter your email address"
              value={form.email}
              error={errors.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
            />
            <Input
              label="Mobile Number"
              type="tel"
              required
              placeholder="Enter your mobile number"
              value={form.mobile}
              error={errors.mobile}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, mobile: e.target.value }));
                setErrors((prev) => ({ ...prev, mobile: '' }));
              }}
            />
            <Input label="Role" value={form.role} disabled />
            <Input label="Member Since" value={form.memberSince} disabled />
          </form>
        ) : (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Full Name
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Username
              </dt>
              <dd className="mt-1 font-mono text-sm text-slate-900 dark:text-slate-100">
                @{user.username}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Email Address
              </dt>
              <dd className="mt-1 break-all text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Mobile Number
              </dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100">
                {user.mobile}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Role
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Member Since
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.memberSince}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </Modal>
  );
};

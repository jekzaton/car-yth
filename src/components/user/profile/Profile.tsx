'use client';

import {
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import axios from 'axios';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  KeyRound,
  Layers,
  LoaderCircle,
  LockKeyhole,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { toast } from 'react-toastify';

import SearchableSelect, {
  type SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import api from '@/lib/axios';
import ProfileHeader from './ProfileHeader';

// ============================================================
// TYPES
// ============================================================

type ProfileUser = {
  id: number;
  cid: string;
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;

  depId: number | null;
  departmentName: string | null;

  systemId: number | null;
  systemName: string | null;

  psId: number | null;
  positionName: string | null;

  profileImage: string | null;

  statusLevel: 'user' | 'member' | 'admin';
};

type SelectOption = {
  id: number;
  name: string;
};

type ProfileForm = {
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;

  depId: string;
  systemId: string;
  psId: string;

  password: string;
  confirmPassword: string;
};

const EMPTY_FORM: ProfileForm = {
  prefix: '',
  firstName: '',
  lastName: '',
  phone: '',

  depId: '',
  systemId: '',
  psId: '',

  password: '',
  confirmPassword: '',
};

const ROLE_LABELS: Record<ProfileUser['statusLevel'], string> = {
  admin: 'ผู้ดูแลระบบ',
  member: 'สมาชิก / เจ้าหน้าที่',
  user: 'ผู้ใช้งานทั่วไป',
};

// ============================================================
// COMPONENT
// ============================================================

export default function Profile() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<ProfileUser | null>(null);
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);

  const [departments, setDepartments] = useState<SelectOption[]>([]);
  const [systems, setSystems] = useState<SelectOption[]>([]);
  const [positions, setPositions] = useState<SelectOption[]>([]);

  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ============================================================
  // FETCH PROFILE
  // ============================================================

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await api.get('/api/auth/profile');
      const profile: ProfileUser = response.data.user;

      setUser(profile);

      setForm({
        prefix: profile.prefix ?? '',
        firstName: profile.firstName ?? '',
        lastName: profile.lastName ?? '',
        phone: profile.phone ?? '',

        depId: profile.depId ? String(profile.depId) : '',
        systemId: profile.systemId ? String(profile.systemId) : '',
        psId: profile.psId ? String(profile.psId) : '',

        password: '',
        confirmPassword: '',
      });

      setPreviewImage(profile.profileImage ?? null);
    } catch (error) {
      console.error('Fetch profile error:', error);
      toast.error('ไม่สามารถโหลดข้อมูลส่วนตัวได้');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ============================================================
  // FETCH OPTIONS
  // ============================================================

  const fetchOptions = useCallback(async () => {
    try {
      const [departmentResponse, systemResponse, positionResponse] =
        await Promise.all([
          api.get('/api/departments'),
          api.get('/api/systems'),
          api.get('/api/positions'),
        ]);

      const departmentData = Array.isArray(departmentResponse.data?.data)
        ? departmentResponse.data.data
        : [];

      const systemData = Array.isArray(systemResponse.data?.data)
        ? systemResponse.data.data
        : [];

      const positionData = Array.isArray(positionResponse.data?.data)
        ? positionResponse.data.data
        : [];

      setDepartments(
        departmentData.map((item: Record<string, unknown>) => ({
          id: Number(item.id ?? item.depId ?? item.dep_id),
          name: String(item.name ?? item.departmentName ?? item.dep_name ?? ''),
        })),
      );

      setSystems(
        systemData.map((item: Record<string, unknown>) => ({
          id: Number(item.id ?? item.systemId ?? item.system_id),
          name: String(item.name ?? item.systemName ?? item.system_name ?? ''),
        })),
      );

      setPositions(
        positionData.map((item: Record<string, unknown>) => ({
          id: Number(item.id ?? item.psId ?? item.ps_id),
          name: String(item.name ?? item.positionName ?? item.ps_name ?? ''),
        })),
      );
    } catch (error) {
      console.error('Fetch profile options error:', error);
      toast.error('ไม่สามารถโหลดข้อมูลหน่วยงานได้');
    }
  }, []);

  useEffect(() => {
    void Promise.all([fetchProfile(), fetchOptions()]);
  }, [fetchProfile, fetchOptions]);

  // ============================================================
  // CLEAN PREVIEW OBJECT URL
  // ============================================================

  useEffect(() => {
    return () => {
      if (previewImage?.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  // ============================================================
  // OPTIONS FOR SearchableSelect
  // ============================================================

  const departmentOptions = useMemo<SearchableSelectOption[]>(
    () =>
      departments.map((item) => ({
        value: String(item.id),
        label: item.name,
      })),
    [departments],
  );

  const positionOptions = useMemo<SearchableSelectOption[]>(
    () =>
      positions.map((item) => ({
        value: String(item.id),
        label: item.name,
      })),
    [positions],
  );

  const systemOptions = useMemo<SearchableSelectOption[]>(
    () =>
      systems.map((item) => ({
        value: String(item.id),
        label: item.name,
      })),
    [systems],
  );

  // ============================================================
  // FORM HELPERS
  // ============================================================

  const updateField = <K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const hasUnsavedChanges = useMemo(() => {
    if (!user) return false;
    const cleanPhone = form.phone.replace(/\D/g, '');

    return (
      Boolean(profileFile) ||
      form.prefix !== (user.prefix ?? '') ||
      form.firstName.trim() !== (user.firstName ?? '') ||
      form.lastName.trim() !== (user.lastName ?? '') ||
      cleanPhone !== (user.phone ?? '') ||
      Number(form.depId || 0) !== Number(user.depId || 0) ||
      Number(form.systemId || 0) !== Number(user.systemId || 0) ||
      Number(form.psId || 0) !== Number(user.psId || 0) ||
      Boolean(form.password.trim())
    );
  }, [user, form, profileFile]);

  const selectedDepartmentName = useMemo(() => {
    if (!form.depId) return user?.departmentName || '-';
    return (
      departments.find((d) => String(d.id) === form.depId)?.name ||
      user?.departmentName ||
      '-'
    );
  }, [departments, form.depId, user?.departmentName]);

  const selectedPositionName = useMemo(() => {
    if (!form.psId) return user?.positionName || '-';
    return (
      positions.find((p) => String(p.id) === form.psId)?.name ||
      user?.positionName ||
      '-'
    );
  }, [positions, form.psId, user?.positionName]);

  const selectedSystemName = useMemo(() => {
    if (!form.systemId) return user?.systemName || '-';
    return (
      systems.find((s) => String(s.id) === form.systemId)?.name ||
      user?.systemName ||
      '-'
    );
  }, [systems, form.systemId, user?.systemName]);

  // ============================================================
  // IMAGE HANDLERS
  // ============================================================

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('รองรับเฉพาะไฟล์ JPG, PNG และ WEBP');
      event.target.value = '';
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('รูปโปรไฟล์ต้องมีขนาดไม่เกิน 5 MB');
      event.target.value = '';
      return;
    }

    if (previewImage?.startsWith('blob:')) {
      URL.revokeObjectURL(previewImage);
    }

    const objectUrl = URL.createObjectURL(file);
    setProfileFile(file);
    setPreviewImage(objectUrl);
  };

  const handleRemoveSelectedImage = () => {
    if (previewImage?.startsWith('blob:')) {
      URL.revokeObjectURL(previewImage);
    }

    setProfileFile(null);
    setPreviewImage(user?.profileImage ?? null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================================
  // RESET
  // ============================================================

  const handleReset = () => {
    if (!user) return;

    if (previewImage?.startsWith('blob:')) {
      URL.revokeObjectURL(previewImage);
    }

    setForm({
      prefix: user.prefix ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      phone: user.phone ?? '',

      depId: user.depId ? String(user.depId) : '',
      systemId: user.systemId ? String(user.systemId) : '',
      psId: user.psId ? String(user.psId) : '',

      password: '',
      confirmPassword: '',
    });

    setProfileFile(null);
    setPreviewImage(user.profileImage ?? null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================================
  // VALIDATE
  // ============================================================

  const validateForm = () => {
    if (!form.prefix) {
      toast.error('กรุณาเลือกคำนำหน้า');
      return false;
    }

    if (!form.firstName.trim()) {
      toast.error('กรุณาระบุชื่อ');
      return false;
    }

    if (!form.lastName.trim()) {
      toast.error('กรุณาระบุนามสกุล');
      return false;
    }

    if (!form.phone.trim()) {
      toast.error('กรุณาระบุเบอร์โทรศัพท์');
      return false;
    }

    const phone = form.phone.replace(/\D/g, '');
    if (phone.length !== 10) {
      toast.error('กรุณาระบุเบอร์โทรศัพท์ 10 หลัก');
      return false;
    }

    if (!form.depId) {
      toast.error('กรุณาเลือกแผนก');
      return false;
    }

    if (!form.psId) {
      toast.error('กรุณาเลือกตำแหน่ง');
      return false;
    }

    if (!form.systemId) {
      toast.error('กรุณาเลือกระบบ / ฝ่าย');
      return false;
    }

    if (form.password) {
      if (form.password.length < 6) {
        toast.error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        return false;
      }

      if (form.password !== form.confirmPassword) {
        toast.error('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
        return false;
      }
    }

    if (!form.password && form.confirmPassword) {
      toast.error('กรุณาระบุรหัสผ่านใหม่');
      return false;
    }

    return true;
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) return;
    if (!validateForm()) return;

    try {
      setIsSaving(true);

      const updates: Record<string, string | number> = {};

      if (form.prefix !== user.prefix) {
        updates.prefix = form.prefix;
      }

      if (form.firstName.trim() !== user.firstName) {
        updates.firstName = form.firstName.trim();
      }

      if (form.lastName.trim() !== user.lastName) {
        updates.lastName = form.lastName.trim();
      }

      const phone = form.phone.replace(/\D/g, '');
      if (phone !== (user.phone ?? '')) {
        updates.phone = phone;
      }

      if (Number(form.depId) !== user.depId) {
        updates.depId = Number(form.depId);
      }

      if (Number(form.systemId) !== user.systemId) {
        updates.systemId = Number(form.systemId);
      }

      if (Number(form.psId) !== user.psId) {
        updates.psId = Number(form.psId);
      }

      if (form.password.trim()) {
        updates.password = form.password;
        updates.confirmPassword = form.confirmPassword;
      }

      if (Object.keys(updates).length > 0) {
        await api.patch('/api/auth/profile', updates);
      }

      if (profileFile) {
        const imageFormData = new FormData();
        imageFormData.append('image', profileFile);
        await api.post('/api/auth/profile/image', imageFormData);
      }

      if (Object.keys(updates).length === 0 && !profileFile) {
        toast.info('ไม่มีข้อมูลที่เปลี่ยนแปลง');
        return;
      }

      toast.success('บันทึกข้อมูลเรียบร้อยแล้ว');
      setProfileFile(null);
      await fetchProfile();
    } catch (error) {
      console.error('Update profile error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ?? 'ไม่สามารถบันทึกข้อมูลได้',
        );
      } else {
        toast.error('ไม่สามารถบันทึกข้อมูลได้');
      }
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================================
  // LOADING SKELETON
  // ============================================================

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-6 pb-8">
        <div className="border-border bg-card h-44 rounded-3xl border" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <div className="border-border bg-card h-64 rounded-3xl border" />
            <div className="border-border bg-card h-56 rounded-3xl border" />
          </div>
          <div className="border-border bg-card h-72 rounded-3xl border xl:col-span-4" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="border-border bg-card mx-auto max-w-2xl rounded-3xl border p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 dark:text-blue-400">
          <UserRound className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-foreground mt-4 text-base font-extrabold">
          ไม่พบข้อมูลผู้ใช้งาน
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อโหลดข้อมูลโปรไฟล์
        </p>
      </div>
    );
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="relative mx-auto w-full max-w-[1600px] pb-10">
      {/* AMBIENT GRADIENT GLOW */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-80 max-w-6xl rounded-full bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.05] to-violet-500/[0.05] blur-3xl"
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* HERO HEADER */}
        <ProfileHeader
          user={user}
          previewImage={previewImage}
          profileFile={profileFile}
          isSaving={isSaving}
          fileInputRef={fileInputRef}
          onReset={handleReset}
          onImageChange={handleImageChange}
          onRemoveSelectedImage={handleRemoveSelectedImage}
        />

        {/* BENTO GRID: LEFT FORM (8 COLS) + RIGHT STICKY SUMMARY (4 COLS) */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-6 xl:col-span-8">
            {/* 1. PERSONAL INFO */}
            <SectionCard
              icon={<UserRound className="h-5 w-5" aria-hidden="true" />}
              title="ข้อมูลส่วนตัว"
              description="ตรวจสอบคำนำหน้า ชื่อ-นามสกุล และเบอร์โทรศัพท์ติดต่อให้เป็นปัจจุบัน"
              badgeClass="from-blue-600 to-indigo-600"
            >
              <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-[130px_minmax(0,1fr)_minmax(0,1fr)]">
                <div>
                  <FieldLabel label="คำนำหน้า" required />
                  <select
                    value={form.prefix}
                    onChange={(event) =>
                      updateField('prefix', event.target.value)
                    }
                    disabled={isSaving}
                    className={inputClass}
                  >
                    <option value="">เลือก</option>
                    <option value="นาย">นาย</option>
                    <option value="นาง">นาง</option>
                    <option value="น.ส.">น.ส.</option>
                  </select>
                </div>

                <div>
                  <FieldLabel label="ชื่อ" required />
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(event) =>
                      updateField('firstName', event.target.value)
                    }
                    disabled={isSaving}
                    placeholder="กรอกชื่อ"
                    autoComplete="given-name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <FieldLabel label="นามสกุล" required />
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(event) =>
                      updateField('lastName', event.target.value)
                    }
                    disabled={isSaving}
                    placeholder="กรอกนามสกุล"
                    autoComplete="family-name"
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-3 md:max-w-md">
                  <FieldLabel
                    label="เบอร์โทรศัพท์มือถือ"
                    icon={<Phone className="h-3.5 w-3.5" aria-hidden="true" />}
                    required
                  />
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => {
                        const value = event.target.value
                          .replace(/\D/g, '')
                          .slice(0, 10);
                        updateField('phone', value);
                      }}
                      disabled={isSaving}
                      placeholder="08xxxxxxxx"
                      maxLength={10}
                      className={`${inputClass} pl-10 tabular-nums`}
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* 2. ORGANIZATION INFO (PORTAL SearchableSelect - ไม่โดนบัง) */}
            <SectionCard
              icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
              title="ข้อมูลหน่วยงาน"
              description="เลือกแผนก ตำแหน่ง และระบบงานปัจจุบันของคุณในโรงพยาบาล (พิมพ์ค้นหาได้)"
              badgeClass="from-indigo-600 to-violet-600"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <div className="min-w-0">
                  <FieldLabel label="แผนก / หน่วยงาน" required />
                  <SearchableSelect
                    value={form.depId}
                    options={departmentOptions}
                    onChange={(value) => updateField('depId', value)}
                    disabled={isSaving}
                    theme="blue"
                    icon={
                      <Building2
                        className="h-4 w-4 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                    }
                    placeholder="เลือกแผนก"
                    searchPlaceholder="พิมพ์ค้นหาแผนก..."
                    emptyText="ไม่พบแผนกที่ค้นหา"
                  />
                </div>

                <div className="min-w-0">
                  <FieldLabel label="ตำแหน่ง" required />
                  <SearchableSelect
                    value={form.psId}
                    options={positionOptions}
                    onChange={(value) => updateField('psId', value)}
                    disabled={isSaving}
                    theme="blue"
                    icon={
                      <Briefcase
                        className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
                        aria-hidden="true"
                      />
                    }
                    placeholder="เลือกตำแหน่ง"
                    searchPlaceholder="พิมพ์ค้นหาตำแหน่ง..."
                    emptyText="ไม่พบตำแหน่งที่ค้นหา"
                  />
                </div>

                <div className="min-w-0">
                  <FieldLabel label="ระบบ / ฝ่าย" required />
                  <SearchableSelect
                    value={form.systemId}
                    options={systemOptions}
                    onChange={(value) => updateField('systemId', value)}
                    disabled={isSaving}
                    theme="blue"
                    icon={
                      <Layers
                        className="h-4 w-4 text-violet-600 dark:text-violet-400"
                        aria-hidden="true"
                      />
                    }
                    placeholder="เลือกระบบ / ฝ่าย"
                    searchPlaceholder="พิมพ์ค้นหาระบบ / ฝ่าย..."
                    emptyText="ไม่พบระบบ / ฝ่ายที่ค้นหา"
                  />
                </div>
              </div>
            </SectionCard>

            {/* 3. ACCOUNT & SECURITY */}
            <SectionCard
              icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
              title="ข้อมูลบัญชีและความปลอดภัย"
              description="รหัสประจำตัวประชาชนไม่สามารถแก้ไขได้ หากไม่ต้องการเปลี่ยนรหัสผ่านให้เว้นว่างไว้"
              badgeClass="from-blue-600 via-indigo-600 to-violet-600"
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="lg:col-span-2">
                  <FieldLabel
                    label="ชื่อผู้ใช้งาน (เลขบัตรประชาชน / CID)"
                    icon={<IdCard className="h-3.5 w-3.5" aria-hidden="true" />}
                  />
                  <div className="relative">
                    <input
                      type="text"
                      value={user.cid}
                      readOnly
                      disabled
                      className="border-border bg-muted/50 text-muted-foreground h-11 w-full cursor-not-allowed rounded-xl border px-4 pr-32 font-mono text-sm font-bold tracking-wider outline-none"
                    />
                    <span className="border-border bg-background text-muted-foreground shadow-2xs absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold">
                      <LockKeyhole className="h-3 w-3" aria-hidden="true" />
                      แก้ไขไม่ได้
                    </span>
                  </div>
                </div>

                <div>
                  <FieldLabel
                    label="รหัสผ่านใหม่"
                    icon={
                      <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                  />
                  <PasswordInput
                    value={form.password}
                    show={showPassword}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    disabled={isSaving}
                    onChange={(value) => updateField('password', value)}
                    onToggle={() => setShowPassword((previous) => !previous)}
                  />
                  <p className="text-muted-foreground mt-1.5 text-[11px]">
                    เว้นว่างไว้ หากไม่ต้องการเปลี่ยนรหัสผ่าน
                  </p>
                </div>

                <div>
                  <FieldLabel
                    label="ยืนยันรหัสผ่านใหม่"
                    icon={
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                  />
                  <PasswordInput
                    value={form.confirmPassword}
                    show={showConfirmPassword}
                    placeholder="กรอกรหัสผ่านอีกครั้ง"
                    disabled={isSaving}
                    onChange={(value) => updateField('confirmPassword', value)}
                    onToggle={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                  />

                  {form.confirmPassword &&
                    form.password === form.confirmPassword && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        รหัสผ่านตรงกัน
                      </p>
                    )}
                </div>
              </div>
            </SectionCard>
          </div>

          {/* RIGHT COLUMN: STICKY ACCOUNT SUMMARY & ACTIONS */}
          <aside className="space-y-5 xl:sticky xl:top-24 xl:col-span-4">
            <div className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
              <div
                aria-hidden="true"
                className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
              />

              <div className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="text-foreground inline-flex items-center gap-1.5 text-xs font-extrabold sm:text-sm">
                    <Sparkles
                      className="h-4 w-4 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    สรุปข้อมูลบัญชี
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 to-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:text-blue-200">
                    <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                    {ROLE_LABELS[user.statusLevel]}
                  </span>
                </div>

                <div className="border-border/70 bg-muted/20 space-y-3 rounded-2xl border p-4 text-xs">
                  <SummaryItem
                    label="ชื่อ-นามสกุล"
                    value={
                      `${form.prefix}${form.firstName} ${form.lastName}`.trim() ||
                      '-'
                    }
                  />
                  <SummaryItem
                    label="เบอร์โทรศัพท์"
                    value={form.phone || '-'}
                  />
                  <SummaryItem label="แผนก" value={selectedDepartmentName} />
                  <SummaryItem label="ตำแหน่ง" value={selectedPositionName} />
                  <SummaryItem label="ระบบ / ฝ่าย" value={selectedSystemName} />
                </div>

                {hasUnsavedChanges && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                    <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-500" />
                    <span>มีการแก้ไขข้อมูลที่ยังไม่ได้บันทึก</span>
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <LoaderCircle
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>กำลังบันทึกข้อมูล...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>บันทึกการเปลี่ยนแปลง</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isSaving || !hasUnsavedChanges}
                    className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground shadow-2xs inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border px-5 text-xs font-semibold transition disabled:pointer-events-none disabled:opacity-45"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>คืนค่าเดิม</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// STYLES & SUB-COMPONENTS
// ============================================================

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-background px-3.5 text-xs font-medium text-foreground shadow-2xs outline-none sm:text-sm transition-all duration-150 hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60';

type SectionCardProps = {
  icon: ReactNode;
  title: string;
  description: string;
  badgeClass: string;
  children: ReactNode;
};

function SectionCard({
  icon,
  title,
  description,
  badgeClass,
  children,
}: SectionCardProps) {
  return (
    <section className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
      <div className="border-border/70 flex items-start gap-3.5 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-5 py-4 sm:px-6">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${badgeClass} text-white shadow-sm`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-foreground text-sm font-extrabold sm:text-base">
            {title}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function FieldLabel({
  label,
  icon,
  required = false,
}: {
  label: string;
  icon?: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="text-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
      {icon && <span className="text-blue-600 dark:text-blue-400">{icon}</span>}
      <span>{label}</span>
      {required && <span className="text-rose-500">*</span>}
    </label>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted-foreground shrink-0 font-medium">
        {label}
      </span>
      <span
        title={value}
        className="text-foreground min-w-0 truncate text-right font-bold"
      >
        {value}
      </span>
    </div>
  );
}

function PasswordInput({
  value,
  show,
  placeholder,
  disabled,
  onChange,
  onToggle,
}: {
  value: string;
  show: boolean;
  placeholder: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        autoComplete="new-password"
        placeholder={placeholder}
        className={`${inputClass} pr-11`}
      />

      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
        className="text-muted-foreground hover:bg-muted hover:text-foreground absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg transition"
        title={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
      >
        {show ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

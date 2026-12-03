'use client';

import axios from 'axios';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  CircleDashed,
  CreditCard,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import Input from '@/components/form/input/InputField';
import SearchSelect from '@/components/form/SearchSelect';
import api from '@/lib/axios';

type Department = {
  depId: number;
  depName: string;
};

type Position = {
  psId: number;
  psName: string;
};

type SystemItem = {
  id: number;
  systemId: number;
  systemName: string;
};

// ================= VALIDATION =================
const userSchema = z
  .object({
    cid: z.string().regex(/^\d{13}$/, 'เลขบัตรประชาชนต้องมี 13 หลัก'),
    prefix: z.string().min(1, 'กรุณาเลือกคำนำหน้าชื่อ'),
    first_name: z
      .string()
      .trim()
      .min(1, 'กรุณากรอกชื่อ')
      .max(255, 'ชื่อต้องไม่เกิน 255 ตัวอักษร'),
    last_name: z
      .string()
      .trim()
      .min(1, 'กรุณากรอกนามสกุล')
      .max(255, 'นามสกุลต้องไม่เกิน 255 ตัวอักษร'),
    phone: z.string().regex(/^\d{10}$/, 'เบอร์โทรศัพท์ต้องมี 10 หลัก'),
    password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
    confirm_password: z.string().min(1, 'กรุณายืนยันรหัสผ่าน'),
    dep_id: z.string().min(1, 'กรุณาเลือกหน่วยงาน'),
    ps_id: z.string().min(1, 'กรุณาเลือกตำแหน่ง'),
    system_id: z.string().min(1, 'กรุณาเลือกระบบ'),
    status: z.enum(['active', 'inactive']),
    status_level: z.enum(['user', 'member', 'admin']),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน',
    path: ['confirm_password'],
  });

type UserForm = z.infer<typeof userSchema>;

// ================= FORMATTERS =================
const formatCid = (value: string) => {
  const numbers = value.replace(/\D/g, '').slice(0, 13);

  return [
    numbers.slice(0, 1),
    numbers.slice(1, 5),
    numbers.slice(5, 10),
    numbers.slice(10, 12),
    numbers.slice(12, 13),
  ]
    .filter(Boolean)
    .join('-');
};

const formatPhone = (value: string) => {
  const numbers = value.replace(/\D/g, '').slice(0, 10);

  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) {
    return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
  }

  return `${numbers.slice(0, 3)}-${numbers.slice(3, 6)}-${numbers.slice(6)}`;
};

const ROLE_META: Record<
  'user' | 'member' | 'admin',
  { label: string; desc: string; badgeClass: string }
> = {
  user: {
    label: 'User (ผู้ใช้งานทั่วไป)',
    desc: 'ใช้งานระบบพื้นฐานและดูข้อมูลของตนเอง',
    badgeClass:
      'border-slate-400/30 bg-slate-500/10 text-slate-700 dark:text-slate-200',
  },
  member: {
    label: 'Member (เจ้าหน้าที่)',
    desc: 'บันทึกและจัดการข้อมูลปฏิบัติงานประจำวัน',
    badgeClass:
      'border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-200',
  },
  admin: {
    label: 'Admin (ผู้ดูแลระบบ)',
    desc: 'จัดการข้อมูลทั้งหมด ตั้งค่าระบบ และสิทธิ์ผู้ใช้',
    badgeClass:
      'border-violet-500/30 bg-violet-500/15 text-violet-700 dark:text-violet-200',
  },
};

export default function CreateUser() {
  const router = useRouter();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [systems, setSystems] = useState<SystemItem[]>([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    mode: 'onTouched',
    defaultValues: {
      cid: '',
      prefix: '',
      first_name: '',
      last_name: '',
      phone: '',
      password: '',
      confirm_password: '',
      dep_id: '',
      ps_id: '',
      system_id: '1',
      status: 'active',
      status_level: 'user',
    },
  });

  const watched = useWatch({ control });

  const fullNameSummary = useMemo(() => {
    const name = [
      watched.prefix,
      watched.first_name?.trim(),
      watched.last_name?.trim(),
    ]
      .filter(Boolean)
      .join(' ');
    return name || 'ชื่อ-นามสกุลผู้ใช้งาน';
  }, [watched.prefix, watched.first_name, watched.last_name]);

  const avatarInitials = useMemo(() => {
    const f = watched.first_name?.trim().charAt(0) ?? '';
    const l = watched.last_name?.trim().charAt(0) ?? '';
    return f || l ? `${f}${l}` : 'U';
  }, [watched.first_name, watched.last_name]);

  const selectedDepartmentName = useMemo(() => {
    if (!watched.dep_id) return 'ยังไม่เลือกหน่วยงาน';
    return (
      departments.find((d) => String(d.depId) === String(watched.dep_id))
        ?.depName ?? 'ยังไม่เลือกหน่วยงาน'
    );
  }, [departments, watched.dep_id]);

  const selectedPositionName = useMemo(() => {
    if (!watched.ps_id) return 'ยังไม่เลือกตำแหน่ง';
    return (
      positions.find((p) => String(p.psId) === String(watched.ps_id))?.psName ??
      'ยังไม่เลือกตำแหน่ง'
    );
  }, [positions, watched.ps_id]);

  const selectedSystemName = useMemo(() => {
    if (!watched.system_id) return 'ยังไม่เลือกระบบ';
    return (
      systems.find((s) => String(s.systemId) === String(watched.system_id))
        ?.systemName ?? 'ยังไม่เลือกระบบ'
    );
  }, [systems, watched.system_id]);

  // Checklist ความพร้อมของข้อมูล
  const checklist = useMemo(
    () => [
      {
        label: 'เลขบัตรประชาชน 13 หลัก',
        done: /^\d{13}$/.test(watched.cid ?? ''),
      },
      {
        label: 'คำนำหน้า ชื่อ และนามสกุล',
        done: Boolean(
          watched.prefix &&
          watched.first_name?.trim() &&
          watched.last_name?.trim(),
        ),
      },
      {
        label: 'เบอร์โทรศัพท์ 10 หลัก',
        done: /^\d{10}$/.test(watched.phone ?? ''),
      },
      {
        label: 'รหัสผ่านและยืนยันรหัสผ่านตรงกัน',
        done: Boolean(
          (watched.password?.length ?? 0) >= 6 &&
          watched.password === watched.confirm_password,
        ),
      },
      {
        label: 'หน่วยงาน ตำแหน่ง และระบบงาน',
        done: Boolean(watched.dep_id && watched.ps_id && watched.system_id),
      },
    ],
    [watched],
  );

  const completedSteps = checklist.filter((item) => item.done).length;

  // ================= LOAD OPTIONS =================
  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoadingOptions(true);

        const [departmentResponse, positionResponse, systemResponse] =
          await Promise.all([
            api.get('/api/departments', { withCredentials: true }),
            api.get('/api/positions', { withCredentials: true }),
            api.get('/api/systems', { withCredentials: true }),
          ]);

        const departmentData = Array.isArray(departmentResponse.data?.data)
          ? departmentResponse.data.data
          : [];
        const positionData = Array.isArray(positionResponse.data?.data)
          ? positionResponse.data.data
          : [];
        const systemData = Array.isArray(systemResponse.data?.data)
          ? systemResponse.data.data
          : [];

        setDepartments(
          departmentData.map((item: Record<string, unknown>) => ({
            depId: Number(item.depId ?? item.dep_id),
            depName: String(item.depName ?? item.dep_name ?? ''),
          })),
        );

        setPositions(
          positionData.map((item: Record<string, unknown>) => ({
            psId: Number(item.psId ?? item.ps_id),
            psName: String(item.psName ?? item.ps_name ?? ''),
          })),
        );

        setSystems(
          systemData.map((item: Record<string, unknown>) => ({
            id: Number(item.id),
            systemId: Number(item.systemId ?? item.system_id),
            systemName: String(item.systemName ?? item.system_name ?? ''),
          })),
        );
      } catch (error) {
        console.error('Load create-user options error:', error);

        if (axios.isAxiosError(error)) {
          toast.error(
            error.response?.data?.message || 'ไม่สามารถโหลดข้อมูลตัวเลือกได้',
          );
        } else {
          toast.error('เกิดข้อผิดพลาดระหว่างโหลดข้อมูล');
        }
      } finally {
        setLoadingOptions(false);
      }
    };

    void loadOptions();
  }, []);

  // ================= SUBMIT =================
  const onSubmit = async (data: UserForm) => {
    try {
      const payload = {
        cid: data.cid,
        prefix: data.prefix,
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        phone: data.phone,
        password: data.password,
        dep_id: Number(data.dep_id),
        ps_id: Number(data.ps_id),
        system_id: Number(data.system_id),
        status: data.status,
        status_level: data.status_level,
      };

      const response = await api.post('/api/users', payload, {
        withCredentials: true,
      });

      toast.success(response.data?.message || 'เพิ่มผู้ใช้งานเรียบร้อยแล้ว');

      router.push('/users');
      router.refresh();
    } catch (error) {
      console.error('Create user error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถเพิ่มผู้ใช้งานได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างเพิ่มผู้ใช้งาน');
      }
    }
  };

  const roleInfo = ROLE_META[watched.status_level ?? 'user'] ?? ROLE_META.user;
  const isAccountActive = (watched.status ?? 'active') === 'active';

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-5">
      {/* SUBTLE AMBIENT BACKDROP */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-80 max-w-6xl rounded-full bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.05] to-violet-500/[0.05] blur-3xl"
      />

      {/* TOP HERO BANNER CARD */}
      <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
        />

        <div
          aria-hidden="true"
          className="bg-blue-500/12 pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-4 bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-violet-500/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
              <UserPlus className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-blue-100 dark:to-indigo-200">
                  เพิ่มบัญชีผู้ใช้งานใหม่
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:text-blue-200">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  User Management
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                บันทึกข้อมูลส่วนตัว รหัสผ่าน สังกัดหน่วยงาน ตำแหน่ง
                และกำหนดสิทธิ์การเข้าถึงระบบ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/users')}
            className="border-border bg-background text-foreground shadow-2xs group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all hover:-translate-x-0.5 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 sm:text-sm dark:hover:text-blue-300"
          >
            <ArrowLeft
              className="h-4 w-4 text-blue-600 transition-transform group-hover:-translate-x-0.5 dark:text-blue-400"
              aria-hidden="true"
            />
            <span>กลับหน้ารายชื่อผู้ใช้งาน</span>
          </button>
        </div>
      </section>

      {/* ASYMMETRIC BENTO GRID: LEFT FORM (8 COLS) + RIGHT STICKY PREVIEW (4 COLS) */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start"
      >
        {/* =====================================================
            LEFT COLUMN: FORM SECTIONS (8 COLS)
        ====================================================== */}
        <div className="space-y-6 xl:col-span-8">
          {/* SECTION 1: PERSONAL INFORMATION */}
          <FormSection
            step="01"
            icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
            title="ข้อมูลส่วนตัวและการติดต่อ"
            description="ระบุเลขบัตรประชาชน 13 หลัก เบอร์โทรศัพท์ และชื่อ-นามสกุลผู้ใช้งาน"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-12">
              {/* CID */}
              <div className="md:col-span-6">
                <FormField label="เลขบัตรประชาชน (CID)" required>
                  <Controller
                    name="cid"
                    control={control}
                    render={({ field }) => (
                      <Input
                        name={field.name}
                        value={formatCid(field.value)}
                        onChange={(event) => {
                          field.onChange(
                            event.target.value.replace(/\D/g, '').slice(0, 13),
                          );
                        }}
                        onBlur={field.onBlur}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="x-xxxx-xxxxx-xx-x"
                        className="tabular-nums"
                        error={Boolean(errors.cid)}
                        hint={errors.cid?.message}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* PHONE */}
              <div className="md:col-span-6">
                <FormField label="เบอร์โทรศัพท์" required>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                      <Input
                        name={field.name}
                        value={formatPhone(field.value)}
                        onChange={(event) => {
                          field.onChange(
                            event.target.value.replace(/\D/g, '').slice(0, 10),
                          );
                        }}
                        onBlur={field.onBlur}
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="080-000-0000"
                        className="tabular-nums"
                        error={Boolean(errors.phone)}
                        hint={errors.phone?.message}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* PREFIX */}
              <div className="sm:col-span-4 md:col-span-3">
                <FormField
                  label="คำนำหน้าชื่อ"
                  required
                  error={errors.prefix?.message}
                >
                  <select
                    {...register('prefix')}
                    className={getSelectClass(Boolean(errors.prefix))}
                  >
                    <option value="">เลือกคำนำหน้า</option>
                    <option value="นาย">นาย</option>
                    <option value="นาง">นาง</option>
                    <option value="นางสาว">นางสาว</option>
                  </select>
                </FormField>
              </div>

              {/* FIRST NAME */}
              <div className="sm:col-span-8 md:col-span-4">
                <FormField label="ชื่อจริง" required>
                  <Controller
                    name="first_name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        placeholder="ระบุชื่อ"
                        error={Boolean(errors.first_name)}
                        hint={errors.first_name?.message}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* LAST NAME */}
              <div className="md:col-span-5">
                <FormField label="นามสกุล" required>
                  <Controller
                    name="last_name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        placeholder="ระบุนามสกุล"
                        error={Boolean(errors.last_name)}
                        hint={errors.last_name?.message}
                      />
                    )}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          {/* SECTION 2: ACCOUNT SECURITY */}
          <FormSection
            step="02"
            icon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
            title="ความปลอดภัยและการเข้าสู่ระบบ"
            description="ตั้งรหัสผ่านสำหรับเข้าใช้งานระบบ (อย่างน้อย 6 ตัวอักษร)"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-12">
              {/* PASSWORD */}
              <div className="md:col-span-6">
                <FormField label="รหัสผ่าน" required>
                  <div className="relative">
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <Input
                          name={field.name}
                          type={showPassword ? 'text' : 'password'}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          autoComplete="new-password"
                          className="pr-11"
                          placeholder="อย่างน้อย 6 ตัวอักษร"
                          error={Boolean(errors.password)}
                          hint={errors.password?.message}
                        />
                      )}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      className="text-muted-foreground hover:text-foreground absolute right-3 top-[22px] -translate-y-1/2 rounded-lg p-1 transition"
                      aria-label={
                        showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </FormField>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="md:col-span-6">
                <FormField label="ยืนยันรหัสผ่าน" required>
                  <div className="relative">
                    <Controller
                      name="confirm_password"
                      control={control}
                      render={({ field }) => (
                        <Input
                          name={field.name}
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          autoComplete="new-password"
                          className="pr-11"
                          placeholder="กรอกรหัสผ่านอีกครั้ง"
                          error={Boolean(errors.confirm_password)}
                          hint={errors.confirm_password?.message}
                        />
                      )}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      className="text-muted-foreground hover:text-foreground absolute right-3 top-[22px] -translate-y-1/2 rounded-lg p-1 transition"
                      aria-label={
                        showConfirmPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </FormField>
              </div>
            </div>
          </FormSection>

          {/* SECTION 3: ORGANIZATION, ROLE & STATUS */}
          <FormSection
            step="03"
            icon={<Building2 className="h-4 w-4" aria-hidden="true" />}
            title="สังกัดหน่วยงาน ระบบงาน และสิทธิ์การใช้งาน"
            description="เลือกหน่วยงาน ตำแหน่ง ระบบที่รับผิดชอบ และระดับสิทธิ์การเข้าถึง"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-12">
              {/* DEPARTMENT */}
              <div className="md:col-span-6">
                <FormField
                  label="หน่วยงาน"
                  required
                  error={errors.dep_id?.message}
                >
                  <Controller
                    name="dep_id"
                    control={control}
                    render={({ field }) => (
                      <SearchSelect
                        value={field.value}
                        placeholder={
                          loadingOptions
                            ? 'กำลังโหลดหน่วยงาน...'
                            : 'ค้นหาและเลือกหน่วยงาน'
                        }
                        options={departments.map((department) => ({
                          value: department.depId,
                          label: department.depName,
                        }))}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* POSITION */}
              <div className="md:col-span-6">
                <FormField
                  label="ตำแหน่ง"
                  required
                  error={errors.ps_id?.message}
                >
                  <Controller
                    name="ps_id"
                    control={control}
                    render={({ field }) => (
                      <SearchSelect
                        value={field.value}
                        placeholder={
                          loadingOptions
                            ? 'กำลังโหลดตำแหน่ง...'
                            : 'ค้นหาและเลือกตำแหน่ง'
                        }
                        options={positions.map((position) => ({
                          value: position.psId,
                          label: position.psName,
                        }))}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* SYSTEM */}
              <div className="md:col-span-4">
                <FormField
                  label="ระบบที่ดูแล"
                  required
                  error={errors.system_id?.message}
                >
                  <Controller
                    name="system_id"
                    control={control}
                    render={({ field }) => (
                      <SearchSelect
                        value={field.value}
                        placeholder={
                          loadingOptions
                            ? 'กำลังโหลดระบบ...'
                            : 'ค้นหาและเลือกระบบ'
                        }
                        options={systems.map((system) => ({
                          value: system.systemId,
                          label: system.systemName,
                        }))}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* ROLE */}
              <div className="md:col-span-4">
                <FormField label="ระดับสิทธิ์การใช้งาน" required>
                  <select
                    {...register('status_level')}
                    className={getSelectClass(false)}
                  >
                    <option value="user">User (ผู้ใช้งานทั่วไป)</option>
                    <option value="member">Member (เจ้าหน้าที่)</option>
                    <option value="admin">Admin (ผู้ดูแลระบบ)</option>
                  </select>
                </FormField>
              </div>

              {/* STATUS */}
              <div className="md:col-span-4">
                <FormField label="สถานะบัญชี">
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => {
                      const isActive = field.value === 'active';

                      return (
                        <div className="border-border bg-background shadow-2xs flex h-11 items-center justify-between gap-3 rounded-xl border px-3.5">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            onClick={() =>
                              field.onChange(isActive ? 'inactive' : 'active')
                            }
                            className="flex min-w-0 items-center gap-2.5 text-left"
                          >
                            <span
                              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                                isActive
                                  ? 'shadow-2xs bg-gradient-to-r from-emerald-500 to-teal-500'
                                  : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  isActive
                                    ? 'translate-x-5.5'
                                    : 'translate-x-0.5'
                                }`}
                              />
                            </span>

                            <span className="text-foreground truncate text-xs font-bold">
                              {isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                            </span>
                          </button>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isActive
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      );
                    }}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>
        </div>

        {/* =====================================================
            RIGHT COLUMN: STICKY LIVE PROFILE PREVIEW + SUBMIT (4 COLS)
        ====================================================== */}
        <aside className="space-y-5 xl:sticky xl:top-24 xl:col-span-4">
          {/* LIVE PROFILE CARD */}
          <div className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
            {/* MINI GRADIENT BANNER */}
            <div className="relative h-20 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 pt-4">
              <div className="flex items-center justify-between text-white">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ring-white/25">
                  <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                  ตัวอย่างบัตรผู้ใช้งาน
                </span>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    isAccountActive
                      ? 'bg-emerald-400/25 text-emerald-50 ring-1 ring-inset ring-emerald-300/40'
                      : 'bg-rose-400/25 text-rose-50 ring-1 ring-inset ring-rose-300/40'
                  }`}
                >
                  {isAccountActive ? '● Active' : '● Inactive'}
                </span>
              </div>
            </div>

            {/* AVATAR & IDENTITY */}
            <div className="px-5 pb-5">
              <div className="-mt-9 mb-3 flex items-end justify-between gap-3">
                <div className="ring-card flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-lg font-extrabold text-white shadow-lg ring-4">
                  {avatarInitials}
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${roleInfo.badgeClass}`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {watched.status_level?.toUpperCase() ?? 'USER'}
                </span>
              </div>

              <h3 className="text-foreground truncate text-base font-extrabold">
                {fullNameSummary}
              </h3>

              <p className="text-muted-foreground mt-0.5 truncate text-xs">
                {selectedPositionName}
              </p>

              {/* DETAIL ROWS */}
              <div className="border-border/70 bg-muted/20 mt-4 space-y-2.5 rounded-2xl border p-3.5 text-xs">
                <PreviewRow
                  icon={<CreditCard className="h-3.5 w-3.5 text-blue-600" />}
                  label="CID"
                  value={watched.cid ? formatCid(watched.cid) : '-'}
                />
                <PreviewRow
                  icon={<Phone className="h-3.5 w-3.5 text-indigo-600" />}
                  label="เบอร์โทร"
                  value={watched.phone ? formatPhone(watched.phone) : '-'}
                />
                <PreviewRow
                  icon={<Building2 className="h-3.5 w-3.5 text-violet-600" />}
                  label="หน่วยงาน"
                  value={selectedDepartmentName}
                />
                <PreviewRow
                  icon={<Briefcase className="h-3.5 w-3.5 text-sky-600" />}
                  label="ตำแหน่ง"
                  value={selectedPositionName}
                />
                <PreviewRow
                  icon={<Database className="h-3.5 w-3.5 text-blue-600" />}
                  label="ระบบที่ดูแล"
                  value={selectedSystemName}
                />
              </div>

              {/* ROLE DESCRIPTION CALLOUT */}
              <div className="mt-3 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.06] to-violet-500/[0.08] px-3.5 py-2.5">
                <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                  {roleInfo.label}
                </p>
                <p className="text-muted-foreground mt-0.5 text-[11px]">
                  {roleInfo.desc}
                </p>
              </div>
            </div>
          </div>

          {/* CHECKLIST + SUBMIT CARD */}
          <div className="border-border/80 bg-card rounded-3xl border p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-foreground text-xs font-extrabold">
                ความครบถ้วนของข้อมูล
              </span>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-blue-700 dark:text-blue-300">
                {completedSteps}/{checklist.length} รายการ
              </span>
            </div>

            {/* PROGRESS BAR */}
            <div className="bg-muted mb-4 h-2 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 transition-all duration-300"
                style={{
                  width: `${(completedSteps / checklist.length) * 100}%`,
                }}
              />
            </div>

            <ul className="space-y-2">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2 text-xs"
                >
                  {item.done ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className="text-muted-foreground/60 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      item.done
                        ? 'text-foreground font-semibold'
                        : 'text-muted-foreground'
                    }
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>

            {/* ACTION BUTTONS */}
            <div className="border-border/80 mt-5 flex flex-col gap-2.5 border-t pt-4 sm:flex-row xl:flex-col">
              <button
                type="submit"
                disabled={isSubmitting || loadingOptions}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>กำลังบันทึกผู้ใช้งาน...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>บันทึกผู้ใช้งาน</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => router.push('/users')}
                disabled={isSubmitting}
                className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 w-full items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

// ============================================================
// SUB COMPONENTS & HELPERS
// ============================================================

function FormSection({
  step,
  icon,
  title,
  description,
  children,
}: {
  step: string;
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
            {icon}
          </div>

          <div>
            <h2 className="text-foreground text-sm font-extrabold sm:text-base">
              {title}
            </h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {description}
            </p>
          </div>
        </div>

        <span className="border-border bg-muted/60 text-muted-foreground hidden rounded-lg border px-2.5 py-1 text-[11px] font-extrabold tabular-nums sm:inline-block">
          STEP {step}
        </span>
      </div>

      {children}
    </section>
  );
}

function FormField({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="block">
      <label className="text-foreground mb-1.5 block text-xs font-semibold">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
}

function PreviewRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1.5 font-medium">
        {icon}
        {label}
      </span>
      <span
        title={value}
        className="text-foreground min-w-0 truncate text-right font-bold tabular-nums"
      >
        {value}
      </span>
    </div>
  );
}

function getSelectClass(hasError: boolean) {
  return [
    'h-11 w-full cursor-pointer rounded-xl border bg-background px-3.5 text-sm font-medium',
    'text-foreground shadow-2xs outline-none transition-all',
    hasError
      ? 'border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
      : 'border-border hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10',
  ].join(' ');
}

'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CarFront,
  Check,
  CheckCircle2,
  CloudUpload,
  ImagePlus,
  LoaderCircle,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import axios from 'axios';
import Image from 'next/image';

import SearchableSelect, {
  type SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import api from '@/lib/axios';

type CarFormData = {
  carCode: string;
  carBrandSub: string;
  carBrandId: string;
  licensePlate: string;
  status: 'active' | 'inactive';
};

type CarBrandItem = {
  id: number;
  carBrandName: string;
};

type CarBrandApiResponse = {
  success?: boolean;
  data?: CarBrandItem[];
};

type CreateCarApiResponse = {
  success: boolean;
  message?: string;
};

type SelectedImage = {
  id: string;
  file: File;
  preview: string;
};

const initialForm: CarFormData = {
  carCode: '',
  carBrandSub: '',
  carBrandId: '',
  licensePlate: '',
  status: 'active',
};

const MAX_IMAGES = 10;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export default function CreateCar() {
  const router = useRouter();

  const [form, setForm] = useState<CarFormData>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [carBrands, setCarBrands] = useState<CarBrandItem[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);

  const [images, setImages] = useState<SelectedImage[]>([]);
  const [mainImageId, setMainImageId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;

    const fetchCarBrands = async () => {
      try {
        const response = await api.get<CarBrandApiResponse>(
          '/api/cars/car-brand',
        );

        if (!mounted) return;

        const data = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        setCarBrands(data);
      } catch (error) {
        console.error('Fetch car brands error:', error);
        if (mounted) {
          toast.error('ไม่สามารถโหลดข้อมูลยี่ห้อรถได้');
        }
      } finally {
        if (mounted) {
          setIsLoadingBrands(false);
        }
      }
    };

    void fetchCarBrands();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const brandOptions = useMemo<SearchableSelectOption[]>(
    () =>
      carBrands.map((brand) => ({
        value: String(brand.id),
        label: brand.carBrandName,
        keywords: [brand.carBrandName, String(brand.id)],
      })),
    [carBrands],
  );

  const selectedBrandName = useMemo(() => {
    if (!form.carBrandId) return '-';
    return (
      carBrands.find((b) => String(b.id) === form.carBrandId)?.carBrandName ??
      '-'
    );
  }, [carBrands, form.carBrandId]);

  const mainImage = useMemo(
    () => images.find((img) => img.id === mainImageId) ?? images[0] ?? null,
    [images, mainImageId],
  );

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (newFiles.length === 0) return;

    if (images.length + newFiles.length > MAX_IMAGES) {
      toast.warning(`อัปโหลดรูปภาพได้สูงสุด ${MAX_IMAGES} รูป`);
      return;
    }

    for (const file of newFiles) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        toast.warning('รองรับเฉพาะ JPG, PNG, WebP และ AVIF');
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.warning('รูปภาพแต่ละไฟล์ต้องไม่เกิน 10 MB');
        return;
      }
    }

    const newImages: SelectedImage[] = newFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      objectUrlsRef.current.add(preview);

      return {
        id: crypto.randomUUID(),
        file,
        preview,
      };
    });

    setImages((previous) => [...previous, ...newImages]);

    if (!mainImageId && newImages.length > 0) {
      setMainImageId(newImages[0].id);
    }
  };

  const handleRemoveImage = (id: string) => {
    const removed = images.find((image) => image.id === id);

    if (removed) {
      URL.revokeObjectURL(removed.preview);
      objectUrlsRef.current.delete(removed.preview);
    }

    const remaining = images.filter((image) => image.id !== id);
    setImages(remaining);

    if (mainImageId === id) {
      setMainImageId(remaining[0]?.id ?? null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const carCode = form.carCode.trim();
    const carBrandSub = form.carBrandSub.trim();
    const licensePlate = form.licensePlate.trim();

    if (!carCode) {
      toast.warning('กรุณาระบุรหัสรถ');
      return;
    }

    if (!form.carBrandId) {
      toast.warning('กรุณาเลือกยี่ห้อรถยนต์');
      return;
    }

    if (!carBrandSub) {
      toast.warning('กรุณาระบุรุ่นรถ / รุ่นย่อย');
      return;
    }

    if (!licensePlate) {
      toast.warning('กรุณาระบุทะเบียนรถ');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('carCode', carCode);
      formData.append('carBrandSub', carBrandSub);
      formData.append('carBrandId', form.carBrandId);
      formData.append('licensePlate', licensePlate);
      formData.append('status', form.status);

      const mainImageIndex = images.findIndex(
        (image) => image.id === mainImageId,
      );
      formData.append('mainImageIndex', String(Math.max(0, mainImageIndex)));

      images.forEach((image) => {
        formData.append('carImages', image.file);
      });

      const response = await api.post<CreateCarApiResponse>(
        '/api/cars',
        formData,
      );

      if (!response.data.success) {
        toast.error(response.data.message ?? 'ไม่สามารถบันทึกข้อมูลรถยนต์ได้');
        return;
      }

      toast.success('เพิ่มข้อมูลยานพาหนะสำเร็จ');
      router.push('/cars');
      router.refresh();
    } catch (error: unknown) {
      console.error('Create car error:', error);

      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(
          error.response?.data?.message ?? 'ไม่สามารถบันทึกข้อมูลรถยนต์ได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isActive = form.status === 'active';

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-5 pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-80 max-w-6xl rounded-full bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.05] to-violet-500/[0.05] blur-3xl"
      />

      {/* TOP HERO BANNER */}
      <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
        />

        <div className="relative flex flex-col gap-4 bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-violet-500/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
              <CarFront className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-blue-100 dark:to-indigo-200">
                  เพิ่มยานพาหนะใหม่
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:text-blue-200">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Fleet Registry
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                กรอกข้อมูลยานพาหนะ เลือกรูปภาพหลัก และกำหนดสถานะพร้อมใช้งาน
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/cars')}
            className="border-border bg-background text-foreground shadow-2xs group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all hover:-translate-x-0.5 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 sm:text-sm dark:hover:text-blue-300"
          >
            <ArrowLeft
              className="h-4 w-4 text-blue-600 transition-transform group-hover:-translate-x-0.5 dark:text-blue-400"
              aria-hidden="true"
            />
            <span>กลับหน้ารายการรถ</span>
          </button>
        </div>
      </section>

      {/* BENTO 2 COLUMNS: LEFT FORM (8 COLS) + RIGHT PREVIEW & SAVE (4 COLS) */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start"
      >
        {/* LEFT COLUMN */}
        <div className="space-y-6 xl:col-span-8">
          {/* SECTION 1: CAR INFO */}
          <FormSection
            step="01"
            icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
            title="ข้อมูลหลักของยานพาหนะ"
            description="ระบุรหัสรถ ยี่ห้อ รุ่นรถ/รุ่นย่อย และเลขทะเบียนรถ"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="carCode"
                  className="text-foreground mb-1.5 block text-xs font-semibold"
                >
                  รหัสรถ <span className="text-rose-500">*</span>
                </label>
                <input
                  id="carCode"
                  name="carCode"
                  type="text"
                  value={form.carCode}
                  onChange={handleChange}
                  maxLength={255}
                  placeholder="เช่น CAR-001"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-foreground mb-1.5 block text-xs font-semibold">
                  ยี่ห้อรถ <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  value={form.carBrandId}
                  options={brandOptions}
                  theme="blue"
                  disabled={isSubmitting || isLoadingBrands}
                  placeholder={
                    isLoadingBrands
                      ? 'กำลังโหลดยี่ห้อรถ...'
                      : 'ค้นหาและเลือกยี่ห้อรถ...'
                  }
                  searchPlaceholder="พิมพ์ชื่อยี่ห้อรถเพื่อค้นหา..."
                  emptyText="ไม่พบยี่ห้อรถที่ค้นหา"
                  icon={<CarFront className="h-4 w-4 text-blue-600" />}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, carBrandId: value }))
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="carBrandSub"
                  className="text-foreground mb-1.5 block text-xs font-semibold"
                >
                  รุ่นรถ / รุ่นย่อย <span className="text-rose-500">*</span>
                </label>
                <input
                  id="carBrandSub"
                  name="carBrandSub"
                  type="text"
                  value={form.carBrandSub}
                  onChange={handleChange}
                  maxLength={255}
                  placeholder="เช่น HR-V e:HEV E"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="licensePlate"
                  className="text-foreground mb-1.5 block text-xs font-semibold"
                >
                  ทะเบียนรถ <span className="text-rose-500">*</span>
                </label>
                <input
                  id="licensePlate"
                  name="licensePlate"
                  type="text"
                  value={form.licensePlate}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="เช่น กข 1234"
                  required
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>
          </FormSection>

          {/* SECTION 2: IMAGES */}
          <FormSection
            step="02"
            icon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
            title="รูปภาพยานพาหนะ"
            description="อัปโหลดได้สูงสุด 10 รูป และคลิกที่รูปเพื่อตั้งเป็นรูปหลัก"
          >
            <div className="mb-3 flex items-center justify-end">
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-blue-700 dark:text-blue-300">
                {images.length}/{MAX_IMAGES} รูป
              </span>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={images.length >= MAX_IMAGES || isSubmitting}
              className="border-border bg-muted/20 group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition hover:border-blue-500/50 hover:bg-blue-500/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 transition group-hover:scale-105 dark:text-blue-300">
                <CloudUpload className="h-6 w-6" aria-hidden="true" />
              </div>

              <span className="text-foreground text-sm font-bold">
                คลิกเพื่อเลือกรูปภาพยานพาหนะ
              </span>
              <span className="text-muted-foreground mt-1 text-xs">
                รองรับ JPG, PNG, WebP, AVIF • ขนาดไม่เกิน 10 MB ต่อไฟล์
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              hidden
              onChange={handleImageChange}
            />

            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {images.map((image) => {
                  const isMain = mainImageId === image.id;

                  return (
                    <div
                      key={image.id}
                      className={`bg-card relative overflow-hidden rounded-2xl border-2 transition ${
                        isMain
                          ? 'border-blue-600 ring-2 ring-blue-500/20'
                          : 'border-border/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setMainImageId(image.id)}
                        className="block w-full"
                      >
                        <div className="bg-muted/30 relative aspect-[4/3]">
                          <Image
                            src={image.preview}
                            alt={image.file.name}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 220px"
                            className="object-cover"
                          />
                        </div>
                      </button>

                      {isMain && (
                        <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                          <Check className="h-3 w-3" />
                          รูปหลัก
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(image.id)}
                        aria-label={`ลบรูป ${image.file.name}`}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white shadow transition hover:bg-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center justify-between gap-2 px-3 py-2">
                        <span className="text-foreground/90 truncate text-xs font-medium">
                          {image.file.name}
                        </span>
                        {isMain && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </FormSection>
        </div>

        {/* RIGHT STICKY PREVIEW + SAVE */}
        <aside className="space-y-5 xl:sticky xl:top-24 xl:col-span-4">
          <div className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
            <div className="bg-muted/30 border-border/70 relative aspect-[16/10] w-full overflow-hidden border-b">
              {mainImage ? (
                <Image
                  src={mainImage.preview}
                  alt="ตัวอย่างรูปหลัก"
                  fill
                  unoptimized
                  sizes="420px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600/15 to-indigo-600/15 text-blue-600 dark:text-blue-300">
                    <CarFront className="h-6 w-6" />
                  </div>
                  <p className="text-muted-foreground text-xs font-medium">
                    ยังไม่ได้เลือกรูปภาพหลัก
                  </p>
                </div>
              )}

              <span
                className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${
                  isActive
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {isActive ? '● ใช้งาน' : '● ไม่ใช้งาน'}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-800 dark:text-blue-200">
                  <BadgeCheck className="h-4 w-4 text-blue-600" />
                  สรุปข้อมูลยานพาหนะ
                </span>
                {form.carCode.trim() && (
                  <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-blue-700 dark:text-blue-300">
                    {form.carCode.trim()}
                  </span>
                )}
              </div>

              <div className="border-border/70 bg-muted/20 space-y-2 rounded-2xl border p-3.5 text-xs">
                <PreviewRow label="ยี่ห้อรถ" value={selectedBrandName} />
                <PreviewRow
                  label="รุ่นรถ / รุ่นย่อย"
                  value={form.carBrandSub.trim() || '-'}
                />
                <PreviewRow
                  label="เลขทะเบียน"
                  value={form.licensePlate.trim() || '-'}
                />
                <PreviewRow
                  label="จำนวนรูปภาพ"
                  value={`${images.length} รูป`}
                />
              </div>

              <div className="border-border/70 bg-muted/20 flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3">
                <div>
                  <p className="text-foreground text-xs font-bold">
                    สถานะพร้อมใช้งาน
                  </p>
                  <p className="text-muted-foreground text-[11px]">
                    {isActive
                      ? 'เปิดให้จองและใช้งานในระบบได้'
                      : 'ปิดการใช้งานชั่วคราว'}
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isActive}
                    onChange={(event) => {
                      setForm((previous) => ({
                        ...previous,
                        status: event.target.checked ? 'active' : 'inactive',
                      }));
                    }}
                  />
                  <span className="relative h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-gradient-to-r peer-checked:from-emerald-500 peer-checked:to-teal-500 dark:bg-slate-700">
                    <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                  </span>
                </label>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting || isLoadingBrands}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      <span>กำลังบันทึกข้อมูล...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>บันทึกข้อมูลยานพาหนะ</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/cars')}
                  disabled={isSubmitting}
                  className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 w-full items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:opacity-50"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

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

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground font-medium">{label}</span>
      <span
        title={value}
        className="text-foreground truncate text-right font-bold tabular-nums"
      >
        {value}
      </span>
    </div>
  );
}

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60';

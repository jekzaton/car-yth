'use client';

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  CarFront,
  ImagePlus,
  LoaderCircle,
  Save,
  Sparkles,
  Star,
  Upload,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Image from 'next/image';

import SearchableSelect, {
  type SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import api from '@/lib/axios';
import { getImageUrl } from '@/lib/image';

type CarStatus = 'active' | 'inactive';

type CarForm = {
  carCode: string;
  carBrandSub: string;
  carBrandId: string;
  licensePlate: string;
  status: CarStatus;
  carImage: string[];
};

type PreviewImage = {
  url: string;
  isNew: boolean;
};

type CarBrandItem = {
  id: number;
  carBrandName: string;
};

export default function EditCar() {
  const router = useRouter();
  const params = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<CarForm>({
    carCode: '',
    carBrandSub: '',
    carBrandId: '',
    licensePlate: '',
    status: 'active',
    carImage: [],
  });

  const [carBrands, setCarBrands] = useState<CarBrandItem[]>([]);
  const [previews, setPreviews] = useState<PreviewImage[]>([]);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const res = await api.get(`/api/cars/edit/${params?.id}`);
        const data = res.data?.data ?? {};

        let images: string[] = [];

        if (data.carImage) {
          try {
            const parsed = JSON.parse(data.carImage);
            if (Array.isArray(parsed)) {
              images = parsed;
            } else if (Array.isArray(parsed.images)) {
              images = parsed.images;
            }
          } catch (err) {
            console.log('parse error:', err);
            images = [];
          }
        }

        setForm({
          carCode: data.carCode ?? '',
          carBrandSub:
            data.carBrandSub ?? data.car_brand ?? data.carBrand ?? '',
          carBrandId: String(data.carBrandId ?? data.car_brand_id ?? ''),
          licensePlate: data.licensePlate ?? data.license_plate ?? '',
          status: data.status === 'inactive' ? 'inactive' : 'active',
          carImage: images,
        });

        setPreviews(
          images.map((img) => ({
            url: img,
            isNew: false,
          })),
        );
        setCoverImage(images[0] ?? null);
      } catch (error) {
        console.error('Fetch car edit error:', error);
        toast.error('ไม่สามารถโหลดข้อมูลยานพาหนะได้');
      } finally {
        setLoading(false);
      }
    };

    void fetchCar();
  }, [params?.id]);

  useEffect(() => {
    const loadCarBrands = async () => {
      try {
        const res = await api.get('/api/cars/car-brand');
        const data = Array.isArray(res.data?.data) ? res.data.data : [];
        setCarBrands(data);
      } catch (error) {
        console.error('Load car brands error:', error);
      }
    };

    void loadCarBrands();
  }, []);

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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const newPreviews: PreviewImage[] = selectedFiles.map((file) => ({
      url: URL.createObjectURL(file),
      isNew: true,
    }));

    setFiles((prev) => [...prev, ...selectedFiles]);

    setPreviews((prev) => {
      const updated = [...prev, ...newPreviews];
      if (!coverImage && updated.length > 0) {
        setCoverImage(updated[0].url);
      }
      return updated;
    });

    e.target.value = '';
  };

  const handleSave = async () => {
    if (!form.carCode.trim()) {
      toast.warning('กรุณาระบุรหัสรถ');
      return;
    }

    if (!form.carBrandSub.trim()) {
      toast.warning('กรุณาระบุรุ่นรถ');
      return;
    }

    if (!form.carBrandId) {
      toast.warning('กรุณาเลือกยี่ห้อรถ');
      return;
    }

    if (!form.licensePlate.trim()) {
      toast.warning('กรุณาระบุทะเบียนรถ');
      return;
    }

    setSaving(true);

    try {
      let uploaded: string[] = [];

      if (files.length > 0) {
        const fd = new FormData();
        files.forEach((file) => {
          fd.append('carImages', file);
        });

        const upload = await api.post('/api/cars/upload', fd);
        uploaded = Array.isArray(upload.data.uploaded)
          ? upload.data.uploaded
          : [];
      }

      let uploadedIndex = 0;
      let savedCoverImage: string | null = null;

      const allImages = previews
        .map((preview) => {
          if (!preview.isNew) {
            if (preview.url === coverImage) {
              savedCoverImage = preview.url;
            }
            return preview.url;
          }

          const uploadedUrl = uploaded[uploadedIndex];
          uploadedIndex += 1;

          if (preview.url === coverImage) {
            savedCoverImage = uploadedUrl ?? null;
          }

          return uploadedUrl;
        })
        .filter((image): image is string => Boolean(image));

      if (!savedCoverImage && allImages.length > 0) {
        savedCoverImage = allImages[0];
      }

      const orderedImages = savedCoverImage
        ? [
            savedCoverImage,
            ...allImages.filter((image) => image !== savedCoverImage),
          ]
        : [];

      const carImageData = {
        main: savedCoverImage,
        images: orderedImages,
      };

      await api.put(`/api/cars/edit/${params?.id}`, {
        carCode: form.carCode.trim(),
        carBrandSub: form.carBrandSub.trim(),
        carBrandId: Number(form.carBrandId),
        licensePlate: form.licensePlate.trim(),
        status: form.status,
        carImage: JSON.stringify(carImageData),
      });

      toast.success('บันทึกการแก้ไขข้อมูลยานพาหนะเรียบร้อยแล้ว');
      router.replace('/cars');
      router.refresh();
    } catch (error) {
      console.error('บันทึกข้อมูลรถไม่สำเร็จ:', error);
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลยานพาหนะได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-80 max-w-[1600px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-blue-600" />
          <p className="text-muted-foreground mt-3 text-sm font-medium">
            กำลังโหลดข้อมูลยานพาหนะ...
          </p>
        </div>
      </div>
    );
  }

  const activeCoverUrl = coverImage || previews[0]?.url || null;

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
                  แก้ไขข้อมูลยานพาหนะ
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:text-blue-200">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {form.carCode || `ID #${params?.id}`}
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                ปรับปรุงรายละเอียดยานพาหนะ สถานะการใช้งาน และรูปภาพประจำรถ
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

      {/* BENTO 2 COLUMNS: LEFT FORM & GALLERY (8 COLS) + RIGHT STICKY SUMMARY & SAVE (4 COLS) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <div className="space-y-6 xl:col-span-8">
          {/* SECTION 1: BASIC INFO */}
          <FormSection
            step="01"
            icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
            title="ข้อมูลหลักของยานพาหนะ"
            description="ระบุข้อมูลหลักของยานพาหนะให้ครบถ้วน"
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
              <div>
                <label className="text-foreground mb-1.5 block text-xs font-semibold">
                  รหัสรถ <span className="text-rose-500">*</span>
                </label>
                <input
                  name="carCode"
                  value={form.carCode}
                  onChange={handleChange}
                  placeholder="เช่น CAR-001"
                  className={`${inputClass} tabular-nums`}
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
                  disabled={saving}
                  placeholder="ค้นหาและเลือกยี่ห้อรถ..."
                  searchPlaceholder="พิมพ์ชื่อยี่ห้อรถเพื่อค้นหา..."
                  emptyText="ไม่พบยี่ห้อรถที่ค้นหา"
                  icon={<CarFront className="h-4 w-4 text-blue-600" />}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, carBrandId: value }))
                  }
                />
              </div>

              <div>
                <label className="text-foreground mb-1.5 block text-xs font-semibold">
                  รุ่นรถ / รุ่นย่อย <span className="text-rose-500">*</span>
                </label>
                <input
                  name="carBrandSub"
                  value={form.carBrandSub}
                  onChange={handleChange}
                  placeholder="เช่น HR-V e:HEV E"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-foreground mb-1.5 block text-xs font-semibold">
                  เลขทะเบียนรถ <span className="text-rose-500">*</span>
                </label>
                <input
                  name="licensePlate"
                  value={form.licensePlate}
                  onChange={handleChange}
                  placeholder="เช่น กข 5482"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>
          </FormSection>

          {/* SECTION 2: STATUS */}
          <FormSection
            step="02"
            icon={<BadgeCheck className="h-4 w-4" aria-hidden="true" />}
            title="สถานะการใช้งาน"
            description="กำหนดว่ารถคันนี้พร้อมสำหรับการจองและใช้งานหรือไม่"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label
                className={`relative flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition-all ${
                  form.status === 'active'
                    ? 'border-emerald-500 bg-gradient-to-r from-emerald-500/15 to-teal-500/10 shadow-sm ring-2 ring-emerald-500/15'
                    : 'border-border bg-background hover:border-emerald-500/40'
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value="active"
                  checked={form.status === 'active'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    form.status === 'active'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {form.status === 'active' ? '✓' : '○'}
                </div>
                <div className="min-w-0">
                  <p className="text-foreground text-xs font-extrabold">
                    ใช้งาน (Active)
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    รถพร้อมสำหรับการจองและใช้งาน
                  </p>
                </div>
              </label>

              <label
                className={`relative flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition-all ${
                  form.status === 'inactive'
                    ? 'border-rose-500 bg-gradient-to-r from-rose-500/15 to-red-500/10 shadow-sm ring-2 ring-rose-500/15'
                    : 'border-border bg-background hover:border-rose-500/40'
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value="inactive"
                  checked={form.status === 'inactive'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    form.status === 'inactive'
                      ? 'bg-rose-600 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {form.status === 'inactive' ? '✓' : '○'}
                </div>
                <div className="min-w-0">
                  <p className="text-foreground text-xs font-extrabold">
                    ไม่ใช้งาน (Inactive)
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    รถจะไม่สามารถนำไปเลือกจองได้
                  </p>
                </div>
              </label>
            </div>
          </FormSection>

          {/* SECTION 3: IMAGE GALLERY */}
          <FormSection
            step="03"
            icon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
            title="รูปภาพยานพาหนะ"
            description="อัปโหลดรูปเพิ่มเติม หรือเลือกรูปหลักสำหรับแสดงในรายการ"
          >
            <label className="border-border bg-muted/20 group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-dashed px-4 py-4 transition hover:border-blue-500/50 hover:bg-blue-500/5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition group-hover:scale-105">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </div>

                <div>
                  <p className="text-foreground text-xs font-bold sm:text-sm">
                    อัปโหลดรูปเพิ่มเติม
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    รองรับ JPG, PNG, WebP และเลือกได้หลายรูป
                  </p>
                </div>
              </div>

              <span className="border-border bg-background shadow-2xs shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white dark:text-blue-300">
                เลือกรูป
              </span>

              <input
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={handleFiles}
              />
            </label>

            {previews.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {previews.map((img, i) => {
                  const isCover = coverImage === img.url;

                  return (
                    <div
                      key={img.url}
                      className={`bg-card group relative overflow-hidden rounded-2xl border transition-all duration-200 ${
                        isCover
                          ? 'border-blue-600 ring-2 ring-blue-500/20'
                          : 'border-border/80'
                      }`}
                    >
                      <div className="bg-muted/30 relative aspect-[16/10] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setCoverImage(img.url)}
                          className="relative block h-full w-full"
                          aria-label={`เลือกรูปที่ ${i + 1} เป็นรูปหลัก`}
                        >
                          <Image
                            src={getImageUrl(img.url)}
                            alt={`รูปรถยนต์ ${i + 1}`}
                            fill
                            unoptimized
                            sizes="260px"
                            className="object-contain p-2.5 transition-transform duration-300 group-hover:scale-105"
                          />
                        </button>

                        {isCover && (
                          <div className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-1 text-[10px] font-bold text-white shadow">
                            <Star
                              fill="currentColor"
                              className="h-3 w-3 text-amber-300"
                            />
                            รูปหลัก
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            const removedImage = previews[i];
                            const updatedPreviews = previews.filter(
                              (_, idx) => idx !== i,
                            );

                            if (removedImage.isNew) {
                              const newImageIndex = previews
                                .slice(0, i)
                                .filter((item) => item.isNew).length;

                              setFiles((prev) =>
                                prev.filter(
                                  (_, fileIndex) => fileIndex !== newImageIndex,
                                ),
                              );
                              URL.revokeObjectURL(removedImage.url);
                            }

                            setPreviews(updatedPreviews);
                            setForm((prev) => ({
                              ...prev,
                              carImage: updatedPreviews
                                .filter((item) => !item.isNew)
                                .map((item) => item.url),
                            }));

                            if (coverImage === removedImage.url) {
                              setCoverImage(updatedPreviews[0]?.url ?? null);
                            }
                          }}
                          aria-label={`ลบรูปที่ ${i + 1}`}
                          className="bg-background/90 absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-rose-600 shadow transition hover:bg-rose-600 hover:text-white"
                        >
                          ×
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <p className="text-foreground truncate text-xs font-bold">
                            รูปรถ #{i + 1}
                          </p>
                          <p className="text-muted-foreground text-[10px]">
                            {isCover ? 'กำลังใช้เป็นรูปหลัก' : 'รูปประกอบ'}
                          </p>
                        </div>

                        {isCover ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-500/15 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                            <Star fill="currentColor" className="h-3 w-3" />
                            รูปหลัก
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCoverImage(img.url)}
                            className="border-border bg-background text-foreground shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300"
                          >
                            ตั้งเป็นรูปหลัก
                          </button>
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
              {activeCoverUrl ? (
                <Image
                  src={getImageUrl(activeCoverUrl)}
                  alt="รูปหลักยานพาหนะ"
                  fill
                  unoptimized
                  sizes="420px"
                  className="object-contain p-3"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <CarFront className="text-muted-foreground h-8 w-8" />
                  <p className="text-muted-foreground text-xs">ไม่มีรูปภาพ</p>
                </div>
              )}

              <span
                className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${
                  form.status === 'active'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {form.status === 'active' ? '● ใช้งาน' : '● ไม่ใช้งาน'}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-800 dark:text-blue-200">
                  <BadgeCheck className="h-4 w-4 text-blue-600" />
                  สรุปข้อมูลหลังแก้ไข
                </span>
                <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-blue-700 dark:text-blue-300">
                  {form.carCode || '-'}
                </span>
              </div>

              <div className="border-border/70 bg-muted/20 space-y-2 rounded-2xl border p-3.5 text-xs">
                <PreviewRow label="ยี่ห้อรถ" value={selectedBrandName} />
                <PreviewRow
                  label="รุ่นรถ / รุ่นย่อย"
                  value={form.carBrandSub || '-'}
                />
                <PreviewRow
                  label="เลขทะเบียน"
                  value={form.licensePlate || '-'}
                />
                <PreviewRow
                  label="รูปภาพทั้งหมด"
                  value={`${previews.length} รูป`}
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      <span>กำลังบันทึกการแก้ไข...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>บันทึกการแก้ไข</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/cars')}
                  disabled={saving}
                  className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 w-full items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:opacity-50"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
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

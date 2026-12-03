'use client';

import axios from 'axios';
import {
  CarFront,
  Check,
  CirclePlus,
  ListFilter,
  LoaderCircle,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import TableCarType, { type CarType } from './TableCarType';
import { Modal } from '@/components/ui/modal';
import api from '@/lib/axios';

type CarTypeForm = {
  typeName: string;
};

const initialForm: CarTypeForm = {
  typeName: '',
};

export default function ListCarType() {
  const [items, setItems] = useState<CarType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteItem, setDeleteItem] = useState<CarType | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [form, setForm] = useState<CarTypeForm>(initialForm);

  const fetchData = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const res = await api.get('/api/cars/type', {
        params: {
          _t: Date.now(),
        },
      });

      setItems(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      console.error('โหลดประเภทรถไม่สำเร็จ:', error);
      if (!silent) {
        setItems([]);
        toast.error('ไม่สามารถโหลดข้อมูลประเภทรถได้');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchData(false);
  }, [fetchData]);

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter((item) =>
      item.typeName.toLowerCase().includes(keyword),
    );
  }, [items, search]);

  const handleCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setOpenModal(true);
  };

  const handleEdit = (item: CarType) => {
    setEditingId(item.typeCarId);
    setForm({
      typeName: item.typeName,
    });
    setOpenModal(true);
  };

  const handleSave = async () => {
    const typeName = form.typeName.trim();

    if (!typeName) {
      toast.warning('กรุณากรอกชื่อประเภทรถ');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        typeName,
      };

      if (editingId !== null) {
        await api.put(`/api/cars/type/${editingId}`, payload);
        toast.success('อัปเดตประเภทรถสำเร็จ');
      } else {
        await api.post('/api/cars/type', payload);
        toast.success('เพิ่มประเภทรถสำเร็จ');
      }

      setOpenModal(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchData(true);
    } catch (error) {
      console.error('บันทึกข้อมูลไม่สำเร็จ:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลได้',
        );
      } else {
        toast.error('ไม่สามารถบันทึกข้อมูลได้');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: CarType) => {
    setDeleteItem(item);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;

    try {
      setDeletingId(deleteItem.typeCarId);

      await api.delete(`/api/cars/type/${deleteItem.typeCarId}`);

      toast.success(`ลบ "${deleteItem.typeName}" เรียบร้อยแล้ว`);

      setDeleteModalOpen(false);
      setDeleteItem(null);

      await fetchData(true);
    } catch (error) {
      console.error('ลบประเภทรถไม่สำเร็จ:', error);

      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || 'ไม่สามารถลบประเภทรถได้');
      } else {
        toast.error('เกิดข้อผิดพลาดในการลบข้อมูล');
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
        {/* SUBTLE AMBIENT BACKDROP */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
        />

        {/* ================= HEADER CARD ================= */}
        <section className="border-border/80 bg-card text-card-foreground relative overflow-hidden rounded-3xl border shadow-sm">
          {/* TOP GRADIENT ACCENT BAR */}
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
            className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl"
          />

          <div className="relative space-y-5 bg-gradient-to-br from-blue-500/[0.06] via-indigo-500/[0.02] to-transparent p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="h-13 w-13 flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
                  <CarFront
                    className="h-6 w-6 sm:h-7 sm:w-7"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-blue-100 dark:to-indigo-200">
                      จัดการประเภทรถ
                    </h1>

                    <span className="shadow-2xs inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 via-indigo-500/15 to-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:border-blue-400/25 dark:text-blue-200">
                      <Sparkles
                        className="h-3 w-3 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      Cars Type
                    </span>
                  </div>

                  <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                    กำหนดและจัดการหมวดหมู่ประเภทรถยนต์ภายในระบบยานพาหนะ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreate}
                className="group inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-blue-600/30 active:translate-y-0 sm:w-auto sm:text-sm"
              >
                <CirclePlus
                  className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90"
                  aria-hidden="true"
                />
                <span>เพิ่มประเภทรถ</span>
              </button>
            </div>

            {/* KPI STAT CARDS */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="border-border/80 bg-card/85 shadow-2xs group relative overflow-hidden rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:border-blue-500/30 hover:shadow-md">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500"
                />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-muted-foreground text-xs font-medium">
                      ประเภทรถทั้งหมด
                    </p>
                    <p className="text-foreground mt-0.5 text-xl font-extrabold tabular-nums">
                      {loading ? '...' : items.length.toLocaleString('th-TH')}{' '}
                      <span className="text-muted-foreground text-xs font-semibold">
                        รายการ
                      </span>
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
                    <CarFront className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="to-card shadow-2xs group relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/[0.08] via-violet-500/[0.04] p-4 transition-all hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500"
                />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      รายการที่แสดงผล
                    </p>
                    <p className="mt-0.5 text-xl font-extrabold tabular-nums text-indigo-800 dark:text-indigo-200">
                      {loading
                        ? '...'
                        : filteredItems.length.toLocaleString('th-TH')}{' '}
                      <span className="text-xs font-semibold text-indigo-600/80 dark:text-indigo-300/80">
                        รายการ
                      </span>
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-700 ring-1 ring-inset ring-indigo-500/25 dark:text-indigo-300">
                    <ListFilter className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CONTENT SECTION ================= */}
        <section className="border-border/80 bg-card relative overflow-hidden rounded-2xl border shadow-sm">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
          />

          {/* Toolbar */}
          <div className="border-border/80 flex flex-col gap-4 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-blue-100 dark:to-indigo-200">
                รายการประเภทรถทั้งหมด
              </h2>

              <p className="text-muted-foreground text-xs">
                พบ {filteredItems.length.toLocaleString('th-TH')} รายการในระบบ
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <Search
                className="text-muted-foreground pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                aria-hidden="true"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อประเภทรถ..."
                className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-10 w-full rounded-xl border pl-10 text-sm outline-none transition-all hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
                  search ? 'pr-10' : 'pr-4'
                }`}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  title="ล้างการค้นหา"
                  aria-label="ล้างการค้นหา"
                  className="text-muted-foreground absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <TableCarType
            items={filteredItems}
            loading={loading}
            deletingId={deletingId}
            onCreate={handleCreate}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </section>
      </div>

      {/* ================= CREATE / EDIT MODAL ================= */}
      {openModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div
            className="absolute inset-0"
            onClick={() => !saving && setOpenModal(false)}
          />

          <div className="border-border/80 bg-card text-card-foreground relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border shadow-2xl">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
            />

            {/* Modal Header */}
            <div className="border-border/70 relative overflow-hidden border-b bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.04] to-transparent px-6 py-5">
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/20">
                    {editingId ? (
                      <Pencil className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <CirclePlus className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>

                  <div>
                    <h3 className="text-foreground text-base font-extrabold">
                      {editingId ? 'แก้ไขประเภทรถ' : 'เพิ่มประเภทรถใหม่'}
                    </h3>

                    <p className="text-muted-foreground mt-0.5 text-xs">
                      กรอกชื่อประเภทรถยนต์ให้ชัดเจน
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setOpenModal(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="border-border bg-background text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Form */}
            <div className="p-6">
              <label className="text-foreground mb-1.5 block text-xs font-semibold">
                ชื่อประเภทรถ <span className="text-rose-500">*</span>
              </label>

              <input
                value={form.typeName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    typeName: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !saving) {
                    e.preventDefault();
                    void handleSave();
                  }
                }}
                placeholder="เช่น รถยนต์นั่งส่วนบุคคล, รถตู้, รถกระบะ"
                className="border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border px-4 text-sm font-medium outline-none transition-all hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* Actions */}
            <div className="border-border/80 bg-muted/25 flex justify-end gap-2.5 border-t px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setOpenModal(false)}
                className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:opacity-50"
              >
                ยกเลิก
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex h-10 min-w-28 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 transition hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 disabled:pointer-events-none disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>บันทึก</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          if (deletingId !== null) return;
          setDeleteModalOpen(false);
          setDeleteItem(null);
        }}
        className="max-w-md overflow-hidden p-0"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-rose-500 to-red-600" />

        <div className="p-6 text-center sm:p-7">
          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25 ring-1 ring-inset ring-white/25">
            <Trash2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <h3 className="text-foreground text-lg font-extrabold">
            ยืนยันการลบประเภทรถ
          </h3>

          <p className="text-muted-foreground mt-1 text-xs">
            กรุณาตรวจสอบชื่อประเภทรถด้านล่างก่อนยืนยันการลบ
          </p>

          <div className="mt-4 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3.5">
            <p className="text-sm font-bold text-rose-700 dark:text-rose-300">
              {deleteItem?.typeName || '-'}
            </p>
          </div>

          <p className="text-muted-foreground mt-3.5 text-xs">
            เมื่อยืนยันการลบแล้ว ข้อมูลนี้จะไม่แสดงในรายการประเภทรถอีก
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              disabled={deletingId !== null}
              onClick={() => {
                setDeleteModalOpen(false);
                setDeleteItem(null);
              }}
              className="border-border bg-background text-muted-foreground hover:bg-muted inline-flex h-10 flex-1 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition disabled:opacity-50"
            >
              ยกเลิก
            </button>

            <button
              type="button"
              disabled={deletingId !== null}
              onClick={confirmDelete}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:from-rose-600 hover:to-red-700 disabled:opacity-60"
            >
              {deletingId !== null ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span>กำลังลบ...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>ยืนยันลบ</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

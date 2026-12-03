'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  CarFront,
  LoaderCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

import CarBrandHeader from './CarBrandHeader';
import CarBrandTable from './CarBrandTable';
import { Modal } from '@/components/ui/modal';
import api from '@/lib/axios';

type CarBrandItem = {
  id: number;
  carBrandName: string;
};

export default function CarBrandList() {
  const [data, setData] = useState<CarBrandItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // CREATE / EDIT MODAL
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CarBrandItem | null>(null);
  const [carBrandName, setCarBrandName] = useState('');
  const [saving, setSaving] = useState(false);

  // DELETE MODAL
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<CarBrandItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCarBrands = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get('/api/cars/car-brand', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const items: CarBrandItem[] = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setData(items);
    } catch (error) {
      console.error('โหลดข้อมูลยี่ห้อรถยนต์ไม่สำเร็จ:', error);
      if (!silent) {
        setData([]);
        toast.error('ไม่สามารถโหลดข้อมูลยี่ห้อรถยนต์ได้');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchCarBrands(false);
  }, [fetchCarBrands]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase('th-TH');
    if (!keyword) return data;

    return data.filter((item) =>
      String(item.carBrandName ?? '')
        .toLocaleLowerCase('th-TH')
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, safeCurrentPage, rowsPerPage]);

  const handleCreate = () => {
    setEditingItem(null);
    setCarBrandName('');
    setModalOpen(true);
  };

  const handleEdit = (item: CarBrandItem) => {
    setEditingItem(item);
    setCarBrandName(item.carBrandName);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingItem(null);
    setCarBrandName('');
  };

  const handleSave = async () => {
    const name = carBrandName.trim();

    if (!name) {
      toast.error('กรุณาระบุชื่อยี่ห้อรถยนต์');
      return;
    }

    if (name.length > 255) {
      toast.error('ชื่อยี่ห้อรถยนต์ต้องไม่เกิน 255 ตัวอักษร');
      return;
    }

    const duplicate = data.some(
      (item) =>
        item.id !== editingItem?.id &&
        item.carBrandName.trim().toLocaleLowerCase('th-TH') ===
          name.toLocaleLowerCase('th-TH'),
    );

    if (duplicate) {
      toast.warning(`มียี่ห้อรถยนต์ "${name}" อยู่แล้ว`);
      return;
    }

    try {
      setSaving(true);

      if (editingItem) {
        await api.patch('/api/cars/car-brand', {
          id: editingItem.id,
          carBrandName: name,
        });
        toast.success('แก้ไขยี่ห้อรถยนต์เรียบร้อยแล้ว');
      } else {
        await api.post('/api/cars/car-brand', {
          carBrandName: name,
        });
        toast.success('เพิ่มยี่ห้อรถยนต์เรียบร้อยแล้ว');
      }

      setModalOpen(false);
      setEditingItem(null);
      setCarBrandName('');

      await fetchCarBrands(true);
    } catch (error) {
      console.error('Save car brand error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            (editingItem
              ? 'ไม่สามารถแก้ไขยี่ห้อรถยนต์ได้'
              : 'ไม่สามารถเพิ่มยี่ห้อรถยนต์ได้'),
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: CarBrandItem) => {
    setDeletingItem(item);
    setDeleteModalOpen(true);
  };

  const handleCloseDelete = () => {
    if (deleting) return;
    setDeleteModalOpen(false);
    setDeletingItem(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    try {
      setDeleting(true);

      await api.delete('/api/cars/car-brand', {
        params: {
          id: deletingItem.id,
        },
      });

      toast.success(
        `ลบยี่ห้อรถยนต์ "${deletingItem.carBrandName}" เรียบร้อยแล้ว`,
      );

      setDeleteModalOpen(false);
      setDeletingItem(null);

      await fetchCarBrands(true);
    } catch (error) {
      console.error('Delete car brand error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถลบยี่ห้อรถยนต์ได้',
        );
      } else {
        toast.error('ไม่สามารถลบยี่ห้อรถยนต์ได้');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
      />

      <CarBrandHeader
        search={search}
        total={filtered.length}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onCreate={handleCreate}
      />

      <CarBrandTable
        data={paginatedData}
        isLoading={isLoading}
        currentPage={safeCurrentPage}
        rowsPerPage={rowsPerPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={(rows) => {
          setRowsPerPage(rows);
          setCurrentPage(1);
        }}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}
      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        className="max-w-lg overflow-hidden p-0"
      >
        <div className="border-border/80 bg-card text-card-foreground overflow-hidden rounded-3xl">
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
          />

          <div className="border-border/70 relative overflow-hidden border-b bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.04] to-violet-500/[0.06] px-6 py-5">
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/25">
                  <CarFront className="h-6 w-6" strokeWidth={2.2} />
                </div>

                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:text-blue-200">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    Car Brand
                  </span>

                  <h3 className="text-foreground mt-0.5 text-lg font-extrabold">
                    {editingItem ? 'แก้ไขยี่ห้อรถยนต์' : 'เพิ่มยี่ห้อรถยนต์'}
                  </h3>

                  <p className="text-muted-foreground text-xs">
                    {editingItem
                      ? 'แก้ไขชื่อยี่ห้อรถยนต์ที่เลือก'
                      : 'เพิ่มยี่ห้อรถยนต์สำหรับใช้ในระบบยานพาหนะ'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                aria-label="ปิดหน้าต่าง"
                className="border-border bg-background text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <label
              htmlFor="carBrandName"
              className="text-foreground text-xs font-semibold"
            >
              ชื่อยี่ห้อรถยนต์
              <span className="ml-1 text-rose-500">*</span>
            </label>

            <p className="text-muted-foreground mt-1 text-xs">
              เช่น Honda, Toyota, Isuzu, Ford หรือ Mitsubishi
            </p>

            <div className="mt-3">
              <input
                id="carBrandName"
                type="text"
                value={carBrandName}
                onChange={(event) => setCarBrandName(event.target.value)}
                disabled={saving}
                autoFocus
                maxLength={255}
                placeholder="กรอกชื่อยี่ห้อรถยนต์"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !saving) {
                    event.preventDefault();
                    void handleSave();
                  }
                }}
                className="border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border px-4 text-sm font-medium outline-none transition-all hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {carBrandName.trim() && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                  <CarFront className="h-4 w-4" strokeWidth={2.2} />
                </div>

                <div className="min-w-0">
                  <p className="text-muted-foreground text-[10px] font-medium">
                    ตัวอย่างชื่อยี่ห้อรถยนต์
                  </p>

                  <p className="text-foreground truncate text-sm font-bold">
                    {carBrandName.trim()}
                  </p>
                </div>
              </div>
            )}

            <div className="border-border/80 bg-muted/25 mt-6 flex items-center justify-end gap-2.5 border-t pt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:opacity-50"
              >
                ยกเลิก
              </button>

              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving || !carBrandName.trim()}
                className="inline-flex h-10 min-w-36 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                    <span>กำลังบันทึก...</span>
                  </>
                ) : editingItem ? (
                  <>
                    <Pencil
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>บันทึกการแก้ไข</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>เพิ่มข้อมูล</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* =====================================================
          DELETE CONFIRMATION MODAL
      ===================================================== */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={handleCloseDelete}
        className="max-w-md overflow-hidden p-0"
      >
        <div className="border-border/80 bg-card text-card-foreground overflow-hidden rounded-3xl">
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-rose-500 to-red-600"
          />

          <div className="p-6 text-center sm:p-7">
            <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25 ring-1 ring-inset ring-white/25">
              <Trash2 className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="text-foreground text-lg font-extrabold">
              ยืนยันการลบยี่ห้อรถยนต์
            </h3>

            <p className="text-muted-foreground mt-1 text-xs">
              คุณต้องการลบยี่ห้อรถยนต์รายการนี้ใช่หรือไม่?
            </p>

            {deletingItem && (
              <div className="mt-4 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3.5">
                <p className="text-muted-foreground text-[10px] font-medium">
                  ยี่ห้อรถยนต์ที่จะลบ
                </p>

                <div className="mt-1 flex items-center justify-center gap-2">
                  <CarFront
                    className="h-4 w-4 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-rose-700 dark:text-rose-300">
                    {deletingItem.carBrandName}
                  </p>
                </div>
              </div>
            )}

            <p className="text-muted-foreground mt-3.5 text-xs">
              เมื่อยืนยันการลบแล้ว จะไม่สามารถกู้คืนข้อมูลนี้ได้
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleCloseDelete}
                disabled={deleting}
                className="border-border bg-background text-muted-foreground hover:bg-muted inline-flex h-10 flex-1 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition disabled:opacity-50"
              >
                ยกเลิก
              </button>

              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting || !deletingItem}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:from-rose-600 hover:to-red-700 disabled:pointer-events-none disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <LoaderCircle
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                    <span>กำลังลบ...</span>
                  </>
                ) : (
                  <>
                    <Trash2
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>ยืนยันลบ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

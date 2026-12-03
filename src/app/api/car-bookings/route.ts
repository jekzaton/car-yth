import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { car_booking, cars, departments, users } from '@/db/schema';
import { verifyAuthToken } from '@/lib/auth';
import { sendMophCarBookingNotify } from '@/lib/mophNotify';

const ALLOWED_LEVELS = new Set(['normal', 'urgent', 'emergency']);

function parseBookingDate(dateStr: string): Date | null {
  const clean = dateStr.trim();
  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 },
      );
    }

    const auth = await verifyAuthToken(token);

    if (!auth?.userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 },
      );
    }

    // 2. แก้ไขส่วน GET USER INFO
    const userResult = await db
      .select({
        userCode: users.user_code,
        prefix: users.prefix,
        firstName: users.first_name,
        lastName: users.last_name,
        depId: users.dep_id,
        departmentName: departments.dep_name,
      })
      .from(users)
      .leftJoin(departments, eq(users.dep_id, departments.dep_id))
      .where(eq(users.id, Number(auth.userId)))
      .limit(1);

    const currentUser = userResult[0];

    if (!currentUser?.userCode) {
      return NextResponse.json(
        {
          success: false,
          message: 'ไม่พบรหัสผู้ใช้งานของผู้จอง',
        },
        { status: 400 },
      );
    }

    // =========================
    // BODY & VALIDATION
    // =========================
    const body = await req.json();

    const cleanCarCode = String(body.carCode ?? '').trim();
    const cleanStartDate = String(body.startDate ?? '').trim();
    const cleanStartTime = String(body.startTime ?? '').trim();
    const cleanEndDate = String(body.endDate ?? '').trim();
    const cleanEndTime = String(body.endTime ?? '').trim();
    const parsedTypeCar = Number(body.typeCar);
    const rawLevel = String(body.levelStatus ?? 'normal').trim();
    const cleanLevelStatus = ALLOWED_LEVELS.has(rawLevel)
      ? (rawLevel as 'normal' | 'urgent' | 'emergency')
      : 'normal';
    const cleanSubject = String(body.subject ?? '').trim();
    const cleanDestination = String(
      body.destination ?? body.description ?? '',
    ).trim();
    const cleanDescription = String(
      body.description ?? body.destination ?? '',
    ).trim();
    const passengerCount = Math.max(1, Number(body.countPeople) || 1);
    const cleanListPeople =
      typeof body.listPeople === 'string' && body.listPeople.trim()
        ? body.listPeople.trim()
        : null;
    const cleanTelDep = String(body.telDep ?? '').trim();
    const cleanPhone =
      typeof body.phone === 'string' && body.phone.trim()
        ? body.phone.replace(/\D/g, '').slice(0, 10) || null
        : null;

    if (
      !cleanCarCode ||
      !cleanStartDate ||
      !cleanStartTime ||
      !cleanEndDate ||
      !cleanEndTime ||
      !Number.isFinite(parsedTypeCar) ||
      parsedTypeCar <= 0 ||
      !cleanSubject ||
      !cleanDescription ||
      !cleanTelDep
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
        },
        { status: 400 },
      );
    }

    const startDateObj = parseBookingDate(cleanStartDate);
    const endDateObj = parseBookingDate(cleanEndDate);

    if (!startDateObj || !endDateObj) {
      return NextResponse.json(
        {
          success: false,
          message: 'รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)',
        },
        { status: 400 },
      );
    }

    // ดึงข้อมูลทะเบียนรถเพื่อนำไปแสดงในแจ้งเตือน
    const carResult = await db
      .select({
        carCode: cars.car_code,
        carBrand: cars.car_brand,
        licensePlate: cars.license_plate,
      })
      .from(cars)
      .where(eq(cars.car_code, cleanCarCode))
      .limit(1);

    const bookedCar = carResult[0];

    // =========================
    // INSERT INTO car_booking
    // =========================
    const insertValues: typeof car_booking.$inferInsert = {
      carCode: cleanCarCode,
      userCode: String(currentUser.userCode).slice(0, 5),
      startDate: startDateObj,
      startTime: cleanStartTime,
      endDate: endDateObj,
      endTime: cleanEndTime,
      typeCar: parsedTypeCar,
      levelStatus: cleanLevelStatus,
      subject: cleanSubject,
      description: cleanDescription,
      countPeople: passengerCount,
      listPeople: cleanListPeople,
      status: 'pending',
      telDep: cleanTelDep.slice(0, 100),
      phone: cleanPhone,
      cUCode: '',
    };

    await db.insert(car_booking).values([insertValues]);

    // =========================
    // MOPH NOTIFY (LINE GROUP)
    // =========================
    const bookerName =
      `${currentUser.prefix ?? ''}${currentUser.firstName ?? ''} ${currentUser.lastName ?? ''}`.trim() ||
      currentUser.userCode;

    // 3. ส่ง departmentName เข้า sendMophCarBookingNotify
    await sendMophCarBookingNotify({
      bookerName,
      departmentName: currentUser.departmentName ?? null,
      telDep: cleanTelDep,
      startDate: cleanStartDate,
      startTime: cleanStartTime,
      endDate: cleanEndDate,
      endTime: cleanEndTime,
      subject: cleanSubject,
      destination: cleanDestination || '-',
      countPeople: passengerCount,
      carCode: cleanCarCode,
      licensePlate: bookedCar?.licensePlate ?? null,
      levelStatus: cleanLevelStatus,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'บันทึกการจองรถเรียบร้อยแล้ว',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST car booking error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'ไม่สามารถบันทึกการจองรถได้',
      },
      { status: 500 },
    );
  }
}

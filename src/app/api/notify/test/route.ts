import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { departments, users } from '@/db/schema';
import { verifyAuthToken } from '@/lib/auth';
import { sendMophCarBookingNotify } from '@/lib/mophNotify';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 },
      );
    }

    const auth = await verifyAuthToken(token);

    if (!auth?.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 },
      );
    }

    const userResult = await db
      .select({
        userCode: users.user_code,
        prefix: users.prefix,
        firstName: users.first_name,
        lastName: users.last_name,
        statusLevel: users.statusLevel,
        departmentName: departments.dep_name,
      })
      .from(users)
      .leftJoin(departments, eq(users.dep_id, departments.dep_id))
      .where(eq(users.id, Number(auth.userId)))
      .limit(1);

    const currentUser = userResult[0];

    if (
      !currentUser ||
      (currentUser.statusLevel !== 'admin' &&
        currentUser.statusLevel !== 'member')
    ) {
      return NextResponse.json(
        { success: false, message: 'ไม่มีสิทธิ์ทดสอบระบบแจ้งเตือน' },
        { status: 403 },
      );
    }

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const testerName =
      `${currentUser.prefix ?? ''}${currentUser.firstName ?? ''} ${currentUser.lastName ?? ''}`.trim() ||
      currentUser.userCode ||
      'ผู้ดูแลระบบ';

    const departmentName =
      currentUser.departmentName?.trim() || 'กลุ่มงานบริหารทั่วไป (ทดสอบระบบ)';

    const result = await sendMophCarBookingNotify({
      bookerName: `${testerName} (ทดสอบระบบ)`,
      departmentName,
      telDep: '1234',
      startDate: dateStr,
      startTime: '08:30',
      endDate: dateStr,
      endTime: '16:30',
      subject: 'ทดสอบการส่งแจ้งเตือนเข้ากลุ่ม LINE (CAR-YTH)',
      destination: 'โรงพยาบาลยางตลาด',
      countPeople: 2,
      carCode: 'TEST-01',
      licensePlate: 'กข 9999 กาฬสินธุ์',
      levelStatus: 'normal',
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: `ส่งแจ้งเตือนไม่สำเร็จ: ${result.error || 'ไม่สามารถเชื่อมต่อ MOPH Notify ได้'}`,
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'ส่งข้อความทดสอบเข้ากลุ่ม LINE เรียบร้อยแล้ว',
    });
  } catch (error) {
    console.error('POST /api/notify/test error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'เกิดข้อผิดพลาดระหว่างทดสอบส่งแจ้งเตือน',
      },
      { status: 500 },
    );
  }
}

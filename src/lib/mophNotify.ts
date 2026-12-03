// src/lib/mophNotify.ts

export type CarBookingNotifyPayload = {
  bookingId?: number | string;
  bookerName: string; // ชื่อผู้จอง
  departmentName?: string | null; // หน่วยงาน (ถ้ามี)
  telDep: string; // เบอร์ภายใน
  startDate: string; // วันที่เริ่มจอง (YYYY-MM-DD)
  startTime: string; // เวลาเริ่ม (HH:mm)
  endDate: string; // ถึงวันที่ (YYYY-MM-DD)
  endTime: string; // ถึงเวลา (HH:mm)
  subject: string; // เรื่องอะไร
  destination: string; // สถานที่
  countPeople: number; // จำนวนผู้เดินทาง
  carCode?: string; // รหัสรถ / ทะเบียน (ถ้ามี)
  licensePlate?: string | null;
  levelStatus?: 'normal' | 'urgent' | 'emergency';
};

function formatThaiDateShort(dateStr: string): string {
  if (!dateStr) return '-';
  const clean = dateStr.trim().slice(0, 10);
  const [year, month, day] = clean.split('-').map(Number);
  if (!year || !month || !day) return dateStr;

  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  }).format(new Date(year, month - 1, day));
}

function formatTimeShort(timeStr: string): string {
  if (!timeStr) return '-';
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  return match ? `${match[1].padStart(2, '0')}:${match[2]} น.` : timeStr;
}

function getUrgencyMeta(level?: CarBookingNotifyPayload['levelStatus']) {
  switch (level) {
    case 'emergency':
      return { label: '🚨 ฉุกเฉิน', badgeColor: '#E11D48' };
    case 'urgent':
      return { label: '⚡ ด่วน', badgeColor: '#D97706' };
    default:
      return { label: '📋 ปกติ', badgeColor: '#059669' };
  }
}

function buildCarBookingMessages(data: CarBookingNotifyPayload) {
  const urgency = getUrgencyMeta(data.levelStatus);
  const startLabel = `${formatThaiDateShort(data.startDate)} (${formatTimeShort(data.startTime)})`;
  const endLabel = `${formatThaiDateShort(data.endDate)} (${formatTimeShort(data.endTime)})`;

  const dateRangeText =
    data.startDate === data.endDate
      ? `${formatThaiDateShort(data.startDate)} เวลา ${formatTimeShort(data.startTime)} - ${formatTimeShort(data.endTime)}`
      : `${startLabel}\nถึง ${endLabel}`;

  const carInfo = [data.carCode, data.licensePlate].filter(Boolean).join(' · ');

  const plainText = [
    `🚗 แจ้งเตือนการจองรถราชการใหม่ (${urgency.label})`,
    ...(carInfo ? [`• รถที่ขอใช้: ${carInfo}`] : []),
    `• ชื่อผู้จอง: ${data.departmentName ? `${data.bookerName} (${data.departmentName})` : data.bookerName || '-'}`,
    `• เบอร์ภายใน: ${data.telDep || '-'}`,
    `• วันที่จอง: ${dateRangeText.replace('\n', ' ')}`,
    `• เรื่อง: ${data.subject || '-'}`,
    `• สถานที่: ${data.destination || '-'}`,
    `• จำนวน: ${Number(data.countPeople || 1).toLocaleString('th-TH')} คน`,
  ].join('\n');

  const createDetailRow = (icon: string, label: string, value: string) => ({
    type: 'box',
    layout: 'horizontal',
    spacing: 'sm',
    alignItems: 'flex-start',
    contents: [
      {
        type: 'text',
        text: `${icon} ${label}`,
        size: 'xs',
        color: '#64748B',
        weight: 'bold',
        flex: 4,
        wrap: true,
      },
      {
        type: 'text',
        text: value || '-',
        size: 'xs',
        color: '#0F172A',
        weight: 'bold',
        flex: 7,
        wrap: true,
      },
    ],
  });

  const flexMessage = {
    type: 'flex',
    altText: plainText,
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#1E3A8A',
        paddingAll: '16px',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            alignItems: 'center',
            justifyContent: 'space-between',
            contents: [
              {
                type: 'text',
                text: 'CAR-YTH · ระบบจองรถราชการ',
                size: 'xxs',
                color: '#BFDBFE',
                weight: 'bold',
              },
              {
                type: 'box',
                layout: 'vertical',
                backgroundColor: urgency.badgeColor,
                cornerRadius: '12px',
                paddingStart: '8px',
                paddingEnd: '8px',
                paddingTop: '2px',
                paddingBottom: '2px',
                contents: [
                  {
                    type: 'text',
                    text: urgency.label,
                    size: 'xxs',
                    color: '#FFFFFF',
                    weight: 'bold',
                  },
                ],
              },
            ],
          },
          {
            type: 'text',
            text: '🚗 มีรายการขอใช้รถเข้ามาใหม่',
            size: 'md',
            color: '#FFFFFF',
            weight: 'bold',
            margin: 'sm',
          },
          ...(carInfo
            ? [
                {
                  type: 'text',
                  text: `รถที่ขอใช้: ${carInfo}`,
                  size: 'xs',
                  color: '#DBEAFE',
                  margin: 'xs',
                },
              ]
            : []),
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'md',
        paddingAll: '16px',
        backgroundColor: '#FFFFFF',
        contents: [
          createDetailRow(
            '👤',
            'ชื่อผู้จอง',
            data.departmentName
              ? `${data.bookerName}\n(${data.departmentName})`
              : data.bookerName,
          ),
          { type: 'separator', color: '#F1F5F9' },
          createDetailRow('☎️', 'เบอร์ภายใน', data.telDep),
          { type: 'separator', color: '#F1F5F9' },
          createDetailRow('📅', 'วันที่จอง', dateRangeText),
          { type: 'separator', color: '#F1F5F9' },
          createDetailRow('📝', 'เรื่อง', data.subject),
          { type: 'separator', color: '#F1F5F9' },
          createDetailRow('📍', 'สถานที่', data.destination),
          { type: 'separator', color: '#F1F5F9' },
          createDetailRow(
            '👥',
            'จำนวน',
            `${Number(data.countPeople || 1).toLocaleString('th-TH')} คน`,
          ),
        ],
      },
      footer: {
        type: 'box',
        layout: 'horizontal',
        backgroundColor: '#F8FAFC',
        paddingAll: '12px',
        justifyContent: 'space-between',
        contents: [
          {
            type: 'text',
            text: 'สถานะ: รอตรวจสอบ/อนุมัติ',
            size: 'xxs',
            color: '#4F46E5',
            weight: 'bold',
          },
          {
            type: 'text',
            text:
              new Intl.DateTimeFormat('th-TH', {
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date()) + ' น.',
            size: 'xxs',
            color: '#94A3B8',
            align: 'end',
          },
        ],
      },
    },
  };

  return { flexMessage, plainText };
}

async function postToMophNotify(
  apiUrl: string,
  clientKey: string,
  secretKey: string,
  messages: unknown[],
): Promise<{ ok: boolean; status: number; bodyText: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'client-key': clientKey,
        'secret-key': secretKey,
      },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });

    const bodyText = await response.text().catch(() => '');
    return {
      ok: response.ok,
      status: response.status,
      bodyText,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * ส่งแจ้งเตือนเข้ากลุ่ม LINE ผ่าน MOPH Notify API (รองรับ Fallback อัตโนมัติ)
 */
export async function sendMophCarBookingNotify(
  payload: CarBookingNotifyPayload,
): Promise<{ success: boolean; error?: string }> {
  const apiUrl =
    process.env.MOPH_NOTIFY_URL?.trim() ||
    'https://morpromt2f.moph.go.th/api/notify/send';
  const clientKey = process.env.MOPH_CLIENT_KEY?.trim();
  const secretKey = process.env.MOPH_SECRET_KEY?.trim();

  if (!clientKey || !secretKey) {
    console.error(
      '[MOPH Notify] ❌ ไม่พบค่า MOPH_CLIENT_KEY หรือ MOPH_SECRET_KEY ใน Environment (.env)',
    );
    return { success: false, error: 'Missing MOPH credentials' };
  }

  const { flexMessage, plainText } = buildCarBookingMessages(payload);

  try {
    // 1. ลองส่งแบบ Flex Message ก่อน
    const flexRes = await postToMophNotify(apiUrl, clientKey, secretKey, [
      flexMessage,
    ]);

    if (flexRes.ok) {
      console.log(
        '[MOPH Notify] ✅ ส่งแจ้งเตือน Flex Message สำเร็จ:',
        flexRes.bodyText,
      );
      return { success: true };
    }

    console.warn(
      `[MOPH Notify] ⚠️ ส่งแบบ Flex ไม่สำเร็จ (${flexRes.status}): ${flexRes.bodyText} -> กำลังสลับส่งแบบข้อความธรรมดา...`,
    );

    // 2. Fallback: ส่งแบบ Text Message หาก Gateway ปฏิเสธ Flex
    const textRes = await postToMophNotify(apiUrl, clientKey, secretKey, [
      { type: 'text', text: plainText },
    ]);

    if (textRes.ok) {
      console.log(
        '[MOPH Notify] ✅ ส่งแจ้งเตือนแบบ Text สำเร็จ:',
        textRes.bodyText,
      );
      return { success: true };
    }

    console.error(
      `[MOPH Notify] ❌ ส่งแจ้งเตือนไม่สำเร็จทั้ง Flex และ Text (${textRes.status}):`,
      textRes.bodyText,
    );
    return {
      success: false,
      error: `HTTP ${textRes.status}: ${textRes.bodyText}`,
    };
  } catch (error) {
    console.error('[MOPH Notify] ❌ เชื่อมต่อ MOPH Notify ล้มเหลว:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

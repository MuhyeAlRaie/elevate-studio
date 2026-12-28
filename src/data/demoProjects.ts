import type { Activity, Design, Order, OrderStatus } from '../types'
import { LOOKS } from './cabinModels'

const ago = (days: number, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString()
const FLOW: OrderStatus[] = ['submitted', 'review', 'approved', 'production', 'completed']

type Row = [en: string, ar: string, areaEn: string, areaAr: string, look: string, daysAgo: number, status: OrderStatus | null]

/** Fictional projects: 24 for Riyadh Elevators (8 active, 5 submitted, 11 approved). */
const RIYADH: Row[] = [
  ['Riyadh Business Tower', 'برج الرياض للأعمال', 'Al Olaya, Riyadh', 'العليا، الرياض', 'tower', 0.2, null],
  ['Narjis Garden Residences', 'مساكن حدائق النرجس', 'An Narjis, Riyadh', 'النرجس، الرياض', 'villa', 1.1, null],
  ['Sahab Office Park', 'مجمع سحاب المكتبي', 'Al Aqiq, Riyadh', 'العقيق، الرياض', 'modern', 2.3, 'submitted'],
  ['Qasr Al Rimal Hotel', 'فندق قصر الرمال', 'As Sahafah, Riyadh', 'الصحافة، الرياض', 'hotel', 3.4, 'review'],
  ['Wadi Medical Centre', 'مركز الوادي الطبي', 'Hittin, Riyadh', 'حطين، الرياض', 'clinic', 4.2, null],
  ['Marsam Gallery', 'معرض مرسم', 'Al Malqa, Riyadh', 'الملقا، الرياض', 'gallery', 5.6, 'submitted'],
  ['Villa Al Yasmin', 'فيلا الياسمين', 'Al Yasmin, Riyadh', 'الياسمين، الرياض', 'classic', 6.3, 'production'],
  ['Durrah Plaza', 'درة بلازا', 'Al Muruj, Riyadh', 'المروج، الرياض', 'luxury', 7.9, null],
  ['Nakheel Heights', 'مرتفعات النخيل', 'An Nakheel, Riyadh', 'النخيل، الرياض', 'modern', 9.4, 'approved'],
  ['Rawabi Clinics', 'عيادات الروابي', 'Ar Rawabi, Riyadh', 'الروابي، الرياض', 'clinic', 11, 'review'],
  ['Maysan Tower B', 'برج ميسان ب', 'King Fahd Road, Riyadh', 'طريق الملك فهد، الرياض', 'tower', 13, 'production'],
  ['Tuwaiq View Apartments', 'شقق إطلالة طويق', 'Dhahrat Laban, Riyadh', 'ظهرة لبن، الرياض', 'villa', 15, null],
  ['Al Rabwah Library', 'مكتبة الربوة', 'Ar Rabwah, Riyadh', 'الربوة، الرياض', 'classic', 17, 'submitted'],
  ['Zahra Shopping Arcade', 'رواق زهرة التجاري', 'Al Wurud, Riyadh', 'الورود، الرياض', 'gallery', 20, 'completed'],
  ['Sidra Business Hub', 'مركز سدرة للأعمال', 'Al Qirawan, Riyadh', 'القيروان، الرياض', 'modern', 22, 'approved'],
  ['Lulu Boutique Suites', 'أجنحة لؤلؤ', 'As Sulaimaniyah, Riyadh', 'السليمانية، الرياض', 'luxury', 26, null],
  ['Najd Heritage House', 'بيت نجد التراثي', 'Ad Diriyah', 'الدرعية', 'hotel', 29, 'completed'],
  ['Ghadeer Residence', 'مسكن الغدير', 'Al Ghadir, Riyadh', 'الغدير، الرياض', 'villa', 33, 'approved'],
  ['Horizon Offices', 'مكاتب الأفق', 'Al Mohammadiyah, Riyadh', 'المحمدية، الرياض', 'modern', 38, 'completed'],
  ['Safa Rehabilitation Centre', 'مركز الصفا للتأهيل', 'As Safa, Riyadh', 'الصفا، الرياض', 'clinic', 44, 'completed'],
  ['Rayyan Court', 'ريان كورت', 'Ar Rayyan, Riyadh', 'الريان، الرياض', 'classic', 51, null],
  ['Orchid Suites', 'أجنحة الأوركيد', 'Al Izdihar, Riyadh', 'الازدهار، الرياض', 'luxury', 58, 'completed'],
  ['Wahat Al Fikr School', 'مدارس واحة الفكر', 'Al Arid, Riyadh', 'العارض، الرياض', 'modern', 64, 'completed'],
  ['Amwaj Villas', 'فلل أمواج', 'Al Khuzama, Riyadh', 'الخزامى، الرياض', 'villa', 72, null],
]
const MODERN: Row[] = [
  ['Corniche Vista', 'إطلالة الكورنيش', 'Ash Shati, Jeddah', 'الشاطئ، جدة', 'gallery', 1.6, 'submitted'],
  ['Marjan Office Tower', 'برج مرجان المكتبي', 'Al Hamra, Jeddah', 'الحمراء، جدة', 'tower', 8, 'production'],
  ['Balad Guest House', 'نزل البلد', 'Al Balad, Jeddah', 'البلد، جدة', 'hotel', 14, null],
  ['Obhur Marina Homes', 'منازل مرسى أبحر', 'Obhur, Jeddah', 'أبحر، جدة', 'villa', 31, 'completed'],
]
const GULF: Row[] = [
  ['Half Moon Residences', 'مساكن نصف القمر', 'Al Khobar', 'الخبر', 'modern', 2.8, 'review'],
  ['Eastern Care Clinic', 'عيادة الرعاية الشرقية', 'Dammam', 'الدمام', 'clinic', 12, 'approved'],
  ['Shatea Villa', 'فيلا الشاطئ', 'Ash Shatea, Dammam', 'الشاطئ، الدمام', 'classic', 19, null],
]

export function createDemoWork(): { designs: Design[]; orders: Order[] } {
  const year = new Date().getFullYear()
  const designs: Design[] = []
  const orders: Order[] = []
  let designNo = 148
  let orderNo = 76
  const add = (companyId: string, rows: Row[]) => rows.forEach(([en, ar, aEn, aAr, look, days, status], i) => {
    const design: Design = {
      id: `ELV-${year}-${String(designNo--).padStart(4, '0')}`,
      companyId,
      projectName: { en, ar },
      customer: { en: `${en} Development`, ar: `شركة تطوير ${ar}` },
      location: { en: aEn, ar: aAr },
      config: structuredClone(LOOKS[look]),
      revision: 1 + (i % 4),
      createdAt: ago(days + 6),
      updatedAt: ago(days),
      preview: look,
    }
    designs.push(design)
    if (!status) return
    const steps = FLOW.slice(0, FLOW.indexOf(status) + 1)
    orders.push({
      id: `AAF-${year}-${String(orderNo--).padStart(4, '0')}`,
      designId: design.id, companyId,
      projectName: design.projectName, customer: design.customer, location: design.location,
      notes: '', revision: design.revision, config: structuredClone(design.config), preview: look,
      status, createdAt: ago(days),
      history: steps.map((s, k) => ({ status: s, at: ago(days * (1 - k / (steps.length + 0.5))) })),
    })
  })
  add('riyadh', RIYADH); add('modern-lift', MODERN); add('gulf', GULF)
  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return { designs, orders }
}

export const createActivities = (): Activity[] => [
  { id: 'a1', at: ago(0, 3), kind: 'design', text: { en: 'Riyadh Elevators updated Riyadh Business Tower', ar: 'حدّثت مصاعد الرياض مشروع برج الرياض للأعمال' } },
  { id: 'a2', at: ago(1.6), kind: 'order', text: { en: 'Modern Lift Solutions submitted Corniche Vista', ar: 'أرسلت حلول المصاعد الحديثة مشروع إطلالة الكورنيش' } },
  { id: 'a3', at: ago(2.1), kind: 'status', text: { en: 'Half Moon Residences moved to Under review', ar: 'انتقل مشروع مساكن نصف القمر إلى قيد المراجعة' } },
  { id: 'a4', at: ago(4), kind: 'material', text: { en: 'Rose Gold wall finish added to the library', ar: 'أُضيف تشطيب الجدران الذهبي الوردي إلى المكتبة' } },
  { id: 'a5', at: ago(6), kind: 'company', text: { en: 'Gulf Elevators Co. started a trial workspace', ar: 'بدأت شركة مصاعد الخليج مساحة عمل تجريبية' } },
]

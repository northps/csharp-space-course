// บทที่ 2: ตัวแปรและชนิดข้อมูล
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) ชนิดข้อมูลพื้นฐาน ---
string shipName = "NORTHSTAR-7";
int crewCount = 2;
double oxygenPercent = 87.5;
decimal repairCost = 1250.50m;
bool doorLocked = true;
char deck = 'C';

Console.WriteLine($"ยาน: {shipName} (ชั้น {deck})");
Console.WriteLine($"ลูกเรือ: {crewCount} คน");
Console.WriteLine($"ออกซิเจน: {oxygenPercent}%");
Console.WriteLine($"ค่าซ่อม: {repairCost} บาท");
Console.WriteLine($"ประตูล็อก: {doorLocked}");

// --- 2) เปลี่ยนค่า ---
oxygenPercent = oxygenPercent - 10;
Console.WriteLine($"ออกซิเจนหลังรั่ว: {oxygenPercent}%");

// --- 3) แปลงชนิด ---
int cut = (int)oxygenPercent;                   // ตัดทศนิยม
int rounded = (int)Math.Round(oxygenPercent);   // ปัดเศษ
Console.WriteLine($"ตัด: {cut}, ปัด: {rounded}");
Console.WriteLine("42" + 1);                    // ต่อข้อความ
Console.WriteLine(int.Parse("42") + 1);         // บวกเลข

// --- 4) var กับ const ---
const int MaxCrew = 4;
var freeSeats = MaxCrew - crewCount;
Console.WriteLine($"ที่ว่าง: {freeSeats} ({freeSeats.GetType()})");

// --- 5) ข้อจำกัดของตัวเลข ---
int max = int.MaxValue;
Console.WriteLine($"int ใหญ่สุด: {max}, บวก 1 แล้วล้นเป็น: {unchecked(max + 1)}");
Console.WriteLine($"double: {0.1 + 0.2}");
Console.WriteLine($"decimal: {0.1m + 0.2m}");

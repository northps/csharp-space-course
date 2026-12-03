// บทที่ 3: ตัวดำเนินการ
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) หารจำนวนเต็ม กับ หารทศนิยม ---
int distance = 7;
int hours = 2;
Console.WriteLine($"int / int       = {distance / hours}");
Console.WriteLine($"double / int    = {(double)distance / hours}");
Console.WriteLine($"เศษ             = {distance % hours}");

// --- 2) แยกหน่วยเวลาด้วย / และ % ---
int totalSeconds = 135;
Console.WriteLine($"{totalSeconds} วินาที = {totalSeconds / 60} นาที {totalSeconds % 60} วินาที");

// --- 3) กำหนดค่าแบบย่อ ---
int fuel = 100;
fuel -= 30;
fuel++;
Console.WriteLine($"เชื้อเพลิง: {fuel}");

// --- 4) เปรียบเทียบและตรรกะ ---
int oxygen = 15;
bool hasPower = true;
bool canOpenDoor = hasPower && oxygen >= 20;
Console.WriteLine($"เปิดประตูได้: {canOpenDoor}");
Console.WriteLine($"ต้องเตือนภัย: {!hasPower || oxygen < 20}");

// --- 5) short-circuit กันหารด้วยศูนย์ ---
int people = 0;
Console.WriteLine($"เสบียงพอ: {people > 0 && 100 / people > 10}");

// --- 6) ternary ---
string status = oxygen >= 20 ? "ปลอดภัย" : "อันตราย";
Console.WriteLine($"สถานะ: {status}");

// --- 7) Math ---
Console.WriteLine($"2 ยกกำลัง 10 = {Math.Pow(2, 10)}");
Console.WriteLine($"Round(2.5) = {Math.Round(2.5)}, แบบโรงเรียน = {Math.Round(2.5, MidpointRounding.AwayFromZero)}");

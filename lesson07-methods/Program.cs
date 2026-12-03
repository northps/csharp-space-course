// บทที่ 7: เมธอด
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- โปรแกรมหลัก: อ่านแล้วรู้เรื่องโดยไม่ต้องดูรายละเอียดข้างล่าง ---
DrawTitle("ตรวจระบบยาน");
double percent = Percent(30, 80);
Console.WriteLine($"ใช้เชื้อเพลิงไป {percent:F1}% -> {FuelStatus(percent)}");

Alert("แรงดันต่ำ");
Alert("ไฟไหม้ห้องเครื่อง", level: 3);

// ส่งแบบคัดลอก กับ ส่งแบบ ref
int energy = 10;
AddCopy(energy);
Console.WriteLine($"หลัง AddCopy: {energy}");
AddRef(ref energy);
Console.WriteLine($"หลัง AddRef: {energy}");

// คืนหลายค่าด้วย tuple
var (min, max) = Range(42, 7);
Console.WriteLine($"ต่ำสุด {min}, สูงสุด {max}");

// recursion
Console.WriteLine($"5! = {Factorial(5)}");

// overloading
Console.WriteLine($"{Calc.Add(1, 2)} และ {Calc.Add(1.5, 2.25)}");

// --- เมธอดทั้งหมด ---
void DrawTitle(string title)
{
    Console.WriteLine($"=== {title} ===");
}

double Percent(int part, int total)
{
    if (total == 0) return 0;
    return (double)part / total * 100;
}

string FuelStatus(double usedPercent) => usedPercent > 80 ? "ใกล้หมด" : "เพียงพอ";

void Alert(string message, int level = 1) => Console.WriteLine($"[ระดับ {level}] {message}");

void AddCopy(int value) => value += 50;

void AddRef(ref int value) => value += 50;

(int Min, int Max) Range(int a, int b) => a < b ? (a, b) : (b, a);

long Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);

static class Calc
{
    public static int Add(int a, int b) => a + b;
    public static double Add(double a, double b) => a + b;
}

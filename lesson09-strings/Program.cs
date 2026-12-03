// บทที่ 9: สตริง
using System.Text;

Console.OutputEncoding = Encoding.UTF8;

// --- 1) index และช่วง ---
string ship = "NORTHSTAR";
Console.WriteLine($"{ship.Length} ตัว, แรก {ship[0]}, ท้าย {ship[^1]}, {ship[0..5]} + {ship[5..]}");

// --- 2) immutable ---
string name = "maya";
name.ToUpper();                          // ผลลัพธ์ถูกทิ้ง
Console.WriteLine($"ไม่รับค่ากลับ: {name}");
name = name.ToUpper();
Console.WriteLine($"รับค่ากลับ: {name}");

// --- 3) Split แล้วนับตามประเภท ---
string[] logs =
{
    "12:01|INFO|Engine start",
    "12:05|ERROR|Oxygen low",
    "bad line",
    "12:09|ERROR|Door stuck",
};
int errors = 0;
foreach (string line in logs)
{
    string[] parts = line.Split('|');
    if (parts.Length != 3)
    {
        Console.WriteLine($"ข้ามบรรทัดเสีย: {line}");
        continue;
    }
    if (parts[1] == "ERROR")
    {
        errors++;
        Console.WriteLine($"{parts[0]} {parts[2]}");
    }
}
Console.WriteLine($"พบ error {errors} รายการ");

// --- 4) char เป็นตัวเลข ---
Console.WriteLine($"'7' - '0' = {'7' - '0'}, ตัวถัดจาก A คือ {(char)('A' + 1)}");

// --- 5) StringBuilder ---
var sb = new StringBuilder();
for (int i = 5; i >= 1; i--)
{
    sb.Append(i).Append("...");
}
sb.Append("ปล่อยยาน");
Console.WriteLine(sb.ToString());

// --- 6) Unicode ---
Console.WriteLine($"\"ที่\".Length = {"ที่".Length}");

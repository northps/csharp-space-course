// บทที่ 6: การวนซ้ำ
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) while: นับถอยหลัง ---
int count = 5;
while (count > 0)
{
    Console.Write($"{count} ");
    count--;
}
Console.WriteLine("ปล่อยยาน!");

// --- 2) for + ตัวสะสม ---
int total = 0;
for (int tank = 1; tank <= 4; tank++)
{
    int liters = tank * 10;
    total += liters;
    Console.WriteLine($"ถังที่ {tank}: {liters} ลิตร (รวม {total})");
}

// --- 3) break กับ continue ---
for (int i = 1; i <= 10; i++)
{
    if (i % 2 == 0) continue;   // ข้ามเลขคู่
    if (i > 7) break;           // พอแล้ว
    Console.Write($"{i} ");
}
Console.WriteLine();

// --- 4) ลูปซ้อน: แผนที่ 3 แถว 6 คอลัมน์ ---
for (int row = 0; row < 3; row++)
{
    for (int col = 0; col < 6; col++)
    {
        Console.Write(row == 1 && col == 3 ? "@ " : ". ");
    }
    Console.WriteLine();
}

// --- 5) foreach กับข้อความ ---
foreach (char c in "MAYA")
{
    Console.Write($"[{c}]");
}
Console.WriteLine();

// --- 6) do-while: ทอยจนกว่าจะได้ 6 ---
int dice;
int rolls = 0;
do
{
    dice = Random.Shared.Next(1, 7);
    rolls++;
} while (dice != 6);
Console.WriteLine($"ทอยได้ 6 แล้ว ใช้มากกว่า 0 ครั้งแน่นอน: {rolls > 0}");

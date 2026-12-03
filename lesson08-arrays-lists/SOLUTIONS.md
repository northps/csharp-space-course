# เฉลยแบบฝึกหัด บทที่ 8

## ข้อ 1: สถิติ

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int[] temps = { 36, 41, 29, 38, 44 };
int sum = 0, min = temps[0], max = temps[0];

foreach (int t in temps)
{
    sum += t;
    if (t < min) min = t;
    if (t > max) max = t;
}
Console.WriteLine($"เฉลี่ย {(double)sum / temps.Length:F1} ต่ำสุด {min} สูงสุด {max}");  // 37.6 29 44
```

## ข้อ 2: กลับด้าน

```csharp
int[] original = { 1, 2, 3, 4 };
int[] reversed = Reversed(original);
Console.WriteLine(string.Join(" ", reversed));   // 4 3 2 1
Console.WriteLine(string.Join(" ", original));   // 1 2 3 4

int[] Reversed(int[] source)
{
    int[] result = new int[source.Length];
    for (int i = 0; i < source.Length; i++)
    {
        result[i] = source[source.Length - 1 - i];
    }
    return result;
}
```

**ประเด็น:** `- 1` สำคัญ เพราะช่องสุดท้ายคือ `Length - 1`

## ข้อ 3: รายการเสบียง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

List<string> items = [];
while (true)
{
    Console.Write("> ");
    string? cmd = Console.ReadLine();
    if (cmd is null or "exit") break;

    if (cmd.StartsWith("add "))
    {
        items.Add(cmd[4..]);
    }
    else if (cmd.StartsWith("remove "))
    {
        Console.WriteLine(items.Remove(cmd[7..]) ? "ลบแล้ว" : "ไม่พบ");
    }
    else if (cmd == "list")
    {
        for (int i = 0; i < items.Count; i++) Console.WriteLine($"{i + 1}. {items[i]}");
    }
    else
    {
        Console.WriteLine("คำสั่ง: add ชื่อ, remove ชื่อ, list, exit");
    }
}
```

**ประเด็น:** `Remove` คืน `bool` บอกว่าลบสำเร็จไหม

## ข้อ 4: นับเลขเต๋า

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int[] counts = new int[7];              // ใช้ช่อง 1-6 ช่อง 0 ปล่อยว่าง
for (int i = 0; i < 6000; i++)
{
    int dice = Random.Shared.Next(1, 7);
    counts[dice]++;
}
for (int face = 1; face <= 6; face++)
{
    Console.WriteLine($"หน้า {face}: {counts[face]}");
}
```

**ประเด็น:** ใช้ค่าเป็น index ได้เลย ไม่ต้องมี `if` หกอัน แต่ละหน้าจะได้ใกล้ ๆ 1,000

## ข้อ 5: ลบค่าผิดปกติ

```csharp
List<int> values = [20, -5, 35, 180, 27];
for (int i = values.Count - 1; i >= 0; i--)
{
    if (values[i] < 0 || values[i] > 100) values.RemoveAt(i);
}
Console.WriteLine(string.Join(", ", values));   // 20, 35, 27
```

## ข้อ 6: แผนที่

```csharp
char[,] map = new char[4, 6];
for (int row = 0; row < map.GetLength(0); row++)
{
    for (int col = 0; col < map.GetLength(1); col++)
    {
        map[row, col] = '.';
    }
}
map[0, 2] = '#';
map[1, 4] = '#';
map[3, 1] = '#';
map[2, 3] = '@';
Show(map);

void Show(char[,] grid)
{
    for (int row = 0; row < grid.GetLength(0); row++)
    {
        for (int col = 0; col < grid.GetLength(1); col++)
        {
            Console.Write($"{grid[row, col]} ");
        }
        Console.WriteLine();
    }
}
```

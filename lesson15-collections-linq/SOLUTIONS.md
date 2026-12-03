# เฉลยแบบฝึกหัด บทที่ 15

## ข้อ 1: นับคำ

```csharp
var counts = new Dictionary<string, int>();
foreach (string word in "go left go right go up".Split(' '))
{
    counts[word] = counts.GetValueOrDefault(word) + 1;
}
foreach (var (word, count) in counts.OrderByDescending(p => p.Value).ThenBy(p => p.Key))
{
    Console.WriteLine($"{word}: {count}");
}
```

**ประเด็น:** `ThenBy` ตัดสินเมื่อจำนวนเท่ากัน ผลจึงเหมือนเดิมทุกครั้ง

## ข้อ 2: ตัวซ้ำ

```csharp
int[] data = { 4, 7, 1, 7, 4 };
var seen = new HashSet<int>();
foreach (int x in data)
{
    if (!seen.Add(x))
    {
        Console.WriteLine(x);    // 7
        break;
    }
}
```

**ประเด็น:** `Add` คืน `false` ถ้ามีอยู่แล้ว วนรอบเดียวจบ ไม่ต้องลูปซ้อน

## ข้อ 3: สินค้า

```csharp
List<Item> items =
[
    new("Tape", "Tool", 50), new("Torch", "Tool", 250),
    new("Rice", "Food", 80), new("Water", "Food", 20),
];

var cheap = items.Where(i => i.Price <= 100).OrderBy(i => i.Price).Select(i => i.Name);
Console.WriteLine(string.Join(", ", cheap));       // Water, Tape, Rice

foreach (var g in items.GroupBy(i => i.Category))
{
    Console.WriteLine($"{g.Key}: {g.Sum(i => i.Price)}");   // Tool: 300, Food: 100
}

record Item(string Name, string Category, int Price);
```

## ข้อ 4: Undo

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int position = 0;
var history = new Stack<int>();

while (true)
{
    Console.Write($"[{position}] > ");
    string? cmd = Console.ReadLine();
    if (cmd is null or "exit") break;

    if (cmd == "undo")
    {
        if (history.TryPop(out int previous)) position = previous;
        else Console.WriteLine("ไม่มีอะไรให้ย้อน");
    }
    else if (cmd.StartsWith("move ") && int.TryParse(cmd[5..], out int step))
    {
        history.Push(position);      // เก็บของเดิมก่อนเปลี่ยน
        position += step;
    }
    else
    {
        Console.WriteLine("คำสั่ง: move ตัวเลข, undo, exit");
    }
}
```

## ข้อ 5: เมธอดรับ lambda

```csharp
List<int> data = [5, 12, 8, 30];
Console.WriteLine(string.Join(" ", Filter(data, x => x > 10)));       // 12 30
Console.WriteLine(string.Join(" ", Filter(data, x => x % 2 == 0)));   // 12 8 30

List<int> Filter(List<int> source, Func<int, bool> rule)
{
    List<int> result = [];
    foreach (int x in source)
    {
        if (rule(x)) result.Add(x);
    }
    return result;
}
```

**ประเด็น:** นี่คือสิ่งที่ `Where` ทำ ต่างตรงที่ของจริงค่อย ๆ ส่งทีละตัวเมื่อถูกขอ

## ข้อ 6: ทายผล

```csharp
int limit = 10;
int[] data = { 5, 15, 25 };
var result = data.Where(x => x > limit);
limit = 20;
Console.WriteLine(result.Count());   // 1
```

**ประเด็น:** การกรองเกิดตอน `Count()` และ lambda จับ **ตัวแปร** `limit` ไม่ใช่ค่าตอนนั้น (เรียกว่า closure) ตอนกรอง `limit` เป็น 20 แล้ว จึงเหลือแค่ 25

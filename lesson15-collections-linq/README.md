# บทที่ 15: คอลเลกชันและ LINQ

> **เป้าหมายของบทนี้**
> - เลือกใช้ `Dictionary`, `HashSet`, `Queue`, `Stack` ให้เหมาะกับงาน
> - เข้าใจ lambda: ส่งโค้ดเป็นค่า
> - กรอง แปลง เรียง จัดกลุ่มข้อมูลด้วย LINQ
> - เข้าใจ deferred execution

---

## 1. `Dictionary<TKey, TValue>`: ค้นด้วยกุญแจ

```csharp
var pins = new Dictionary<string, int>
{
    ["Bridge"] = 4821,
    ["Engine"] = 1199,
};
pins["Cryo"] = 7070;                          // เพิ่ม หรือแก้ถ้ามีอยู่แล้ว
Console.WriteLine(pins["Bridge"]);            // 4821

if (pins.TryGetValue("Garden", out int pin)) Console.WriteLine(pin);
else Console.WriteLine("ไม่มีห้องนี้");

foreach (var (room, code) in pins) Console.WriteLine($"{room}: {code}");
```

`pins["Garden"]` ที่ไม่มีอยู่จะโยน `KeyNotFoundException` จึงควรใช้ `TryGetValue`
อย่าพึ่งพาลำดับเวลาวน เพราะ `Dictionary` ไม่รับประกันลำดับ

### เบื้องหลัง: hash table

แทนที่จะไล่หาทีละตัว ระบบคำนวณตัวเลขจากกุญแจ (**hash code**) แล้วแปลงเป็นหมายเลขช่อง ไปดูช่องนั้นได้ทันที ข้อมูลล้านตัวก็หาได้เร็วแทบเท่าร้อยตัว กุญแจจึงต้องไม่เปลี่ยนค่าหลังใส่ไป `string` และ `record` เหมาะมาก

### รูปแบบที่ใช้บ่อย: นับความถี่

```csharp
var counts = new Dictionary<char, int>();
foreach (char c in "MAYDAY")
{
    counts[c] = counts.GetValueOrDefault(c) + 1;
}
Console.WriteLine($"A={counts['A']} Y={counts['Y']}");    // A=2 Y=2
```

## 2. คอลเลกชันอื่น

```csharp
var visited = new HashSet<string> { "Cryo" };
Console.WriteLine($"{visited.Add("Cryo")} {visited.Add("Bridge")}");   // False True ไม่เก็บซ้ำ

var queue = new Queue<string>();               // เข้าก่อนออกก่อน (FIFO)
queue.Enqueue("A"); queue.Enqueue("B");
Console.WriteLine(queue.Dequeue());            // A

var stack = new Stack<string>();               // เข้าหลังออกก่อน (LIFO)
stack.Push("A"); stack.Push("B");
Console.WriteLine(stack.Pop());                // B
```

| ต้องการ | ใช้ |
|---|---|
| เรียงลำดับ เข้าถึงด้วยตำแหน่ง | `List<T>` |
| หาค่าจากกุญแจ | `Dictionary<K,V>` |
| ตรวจว่ามีหรือยัง ไม่เอาซ้ำ | `HashSet<T>` |
| คิวงาน | `Queue<T>` |
| ย้อนกลับ (undo) | `Stack<T>` |

## 3. Lambda: โค้ดที่ส่งเป็นค่า

```csharp
Func<int, bool> isLow = x => x < 20;          // รับ int คืน bool
Action<string> alert = m => Console.WriteLine($"! {m}");   // ไม่คืนค่า

if (isLow(15)) alert("ออกซิเจนต่ำ");
```

`x => x < 20` อ่านว่า "รับ x แล้วคืน x < 20" คือเมธอดไม่มีชื่อ ชนิดที่เก็บเมธอดได้เรียกว่า **delegate** คล้าย function pointer ตอนใช้ `attachInterrupt(pin, onPress, RISING)` บน Arduino

## 4. LINQ: บอกว่าอยากได้อะไร

```csharp
int[] oxygen = { 98, 15, 60, 8, 75 };

var low = oxygen.Where(x => x < 20);                // กรอง
var labels = oxygen.Select(x => $"{x}%");           // แปลงทีละตัว
var sorted = oxygen.OrderByDescending(x => x);      // เรียง
Console.WriteLine(string.Join(" ", low));           // 15 8
Console.WriteLine(string.Join(" ", labels));        // 98% 15% 60% 8% 75%
Console.WriteLine(string.Join(" ", sorted.Take(2)));// 98 75

Console.WriteLine($"{oxygen.Sum()} {oxygen.Average()} {oxygen.Min()} {oxygen.Max()}");   // 256 51.2 8 98
Console.WriteLine(oxygen.Any(x => x < 10));         // True มีบ้างไหม
Console.WriteLine(oxygen.All(x => x > 0));          // True ทุกตัวไหม
Console.WriteLine(oxygen.Count(x => x >= 60));      // 3
```

เทียบกับบทที่ 8 ที่เขียนลูปเอง LINQ ทำลูปเดียวกันข้างใน แต่โค้ดบอกเจตนาชัดกว่า

### กับออบเจกต์

```csharp
List<Crew> crew = [new("Maya", "Pilot", 90), new("Tonkla", "Cadet", 35), new("Ken", "Cadet", 60)];

var names = crew.Where(c => c.Role == "Cadet").OrderBy(c => c.Oxygen).Select(c => c.Name).ToList();
Console.WriteLine(string.Join(", ", names));               // Tonkla, Ken

Crew? engineer = crew.FirstOrDefault(c => c.Role == "Engineer");
Console.WriteLine(engineer?.Name ?? "ไม่มีวิศวกร");

Console.WriteLine(crew.MinBy(c => c.Oxygen)?.Name);        // Tonkla

foreach (var group in crew.GroupBy(c => c.Role))
{
    Console.WriteLine($"{group.Key}: {group.Count()} คน เฉลี่ย {group.Average(c => c.Oxygen)}");
}

record Crew(string Name, string Role, int Oxygen);
```

## 5. Deferred execution: ยังไม่ทำจนกว่าจะใช้

```csharp
List<int> data = [1, 2, 3];
var big = data.Where(x => x >= 2);       // แค่ "สูตร" ยังไม่ได้กรอง
data.Add(10);
Console.WriteLine(big.Count());          // 3 เพราะกรองตอนนี้ เห็น 10 ด้วย

var fixedList = data.Where(x => x >= 2).ToList();   // ทำเดี๋ยวนี้และเก็บผล
data.Add(20);
Console.WriteLine(fixedList.Count);      // 3 ไม่เปลี่ยน
```

ใช้ผลหลายครั้งให้ `ToList()` ไว้ จะได้ไม่คำนวณซ้ำ

## 6. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `KeyNotFoundException` | อ่านกุญแจที่ไม่มี | `TryGetValue` |
| `ArgumentException: An item with the same key...` | `Add` กุญแจซ้ำ | ใช้ `dict[key] = value` |
| `InvalidOperationException: Sequence contains no elements` | `First()`, `Max()`, `Average()` กับชุดว่าง | `FirstOrDefault()` หรือตรวจ `Any()` |
| ลิสต์เดิมไม่เปลี่ยน | LINQ สร้างผลใหม่ | รับค่ากลับ |
| ผลเปลี่ยนเองภายหลัง | deferred execution | `ToList()` |

## 7. สรุป

- เลือกคอลเลกชันตามวิธีใช้ ไม่ใช่ตามความเคยชิน
- lambda คือการส่งพฤติกรรมเป็นค่า
- `Where` กรอง, `Select` แปลง, `OrderBy` เรียง, `GroupBy` จัดกลุ่ม
- จบด้วย `ToList()` เมื่อจะเก็บผล

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 8. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: นับคำ** นับแต่ละคำใน `"go left go right go up"` แสดงจากมากไปน้อย

**ข้อ 2: ตัวซ้ำ** หาเลขตัวแรกที่ซ้ำใน `{ 4, 7, 1, 7, 4 }` ด้วย `HashSet`

**ข้อ 3: สินค้า** จากลิสต์ `record Item(string Name, string Category, int Price)` หาชื่อสินค้าที่ราคาไม่เกิน 100 เรียงตามราคา และราคารวมต่อหมวด

**ข้อ 4: Undo** คำสั่ง `move x`, `undo`, `exit` ใช้ `Stack`

**ข้อ 5: เมธอดรับ lambda** เขียน `Filter(List<int> data, Func<int, bool> rule)` เอง โดยไม่ใช้ `Where`

**ข้อ 6: ทายผล** โค้ดนี้แสดงอะไร เพราะอะไร

```csharp
int limit = 10;
int[] data = { 5, 15, 25 };
var result = data.Where(x => x > limit);
limit = 20;
Console.WriteLine(result.Count());
```

---

➡️ บทถัดไป: [บทที่ 16: ไฟล์](../lesson16-files/README.md)

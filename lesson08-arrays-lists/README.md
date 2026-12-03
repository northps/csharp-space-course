# บทที่ 8: อาร์เรย์และลิสต์ (Arrays & Lists)

> **เป้าหมายของบทนี้**
> - เก็บข้อมูลหลายชิ้นในตัวแปรเดียว
> - เลือกใช้อาร์เรย์ (ขนาดคงที่) หรือ `List<T>` (ยืดหดได้)
> - เขียนสูตรมาตรฐาน: หาผลรวม หาค่ามากสุด ค้นหา
> - เข้าใจ reference และบั๊กจากการใช้ข้อมูลก้อนเดียวกัน

---

## 1. อาร์เรย์

ถ้ามีเซนเซอร์ 100 ตัว เราไม่อยากประกาศตัวแปร 100 ตัว **อาร์เรย์** คือช่องเก็บข้อมูลชนิดเดียวกันที่เรียงติดกัน

```csharp
int[] oxygen = { 98, 75, 60, 88 };
Console.WriteLine(oxygen[0]);          // 98 ช่องแรกคือ 0
oxygen[1] = 80;                        // แก้ค่า
Console.WriteLine(oxygen.Length);      // 4
Console.WriteLine(oxygen[^1]);         // 88 นับจากท้าย

string[] rooms = new string[3];        // 3 ช่อง ยังเป็น null
int[] zeros = new int[5];              // 5 ช่อง เป็น 0 ทั้งหมด
```

### ทำไม index เริ่มที่ 0

index คือ **ระยะห่างจากจุดเริ่มต้น** ตำแหน่งของช่อง `i` คือ `ตำแหน่งเริ่มของข้อมูล + i × ขนาดต่อช่อง` ช่องแรกห่าง 0

```
index:     0      1      2      3
        ┌──────┬──────┬──────┬──────┐
        │  98  │  75  │  60  │  88  │
        └──────┴──────┴──────┴──────┘
```

คำนวณตำแหน่งได้ทันที จึงเข้าถึงช่องไหนก็เร็วเท่ากัน ช่องสุดท้ายคือ `Length - 1`
ถ้าเกินขอบเขต C# จะโยน `IndexOutOfRangeException` ส่วน C++ บน Arduino อาจไปอ่านหน่วยความจำส่วนอื่นเงียบ ๆ

## 2. วนผ่านอาร์เรย์

```csharp
int[] oxygen = { 98, 75, 60, 88 };
for (int i = 0; i < oxygen.Length; i++)     // ต้องรู้ตำแหน่ง หรือจะแก้ค่า
{
    Console.WriteLine($"ห้อง {i}: {oxygen[i]}");
}
foreach (int value in oxygen)               // แค่อ่านทุกค่า
{
    Console.Write($"{value} ");
}
```

## 3. สูตรที่ต้องเขียนได้

```csharp
int[] data = { 98, 75, 60, 88 };

int sum = 0;
int max = data[0];                 // เริ่มจากตัวแรก ไม่ใช่ 0
int foundAt = -1;                  // -1 = ยังไม่เจอ
for (int i = 0; i < data.Length; i++)
{
    sum += data[i];
    if (data[i] > max) max = data[i];
    if (data[i] == 60 && foundAt == -1) foundAt = i;
}
Console.WriteLine($"เฉลี่ย {(double)sum / data.Length}, มากสุด {max}, เจอ 60 ที่ {foundAt}");
```

บทที่ 15 จะมีวิธีสั้นกว่านี้ แต่ต้องเข้าใจแบบนี้ก่อน จะได้รู้ว่าเบื้องหลังทำอะไร

## 4. `List<T>`: ยืดหดได้

อาร์เรย์สร้างแล้วเปลี่ยนขนาดไม่ได้ ถ้าจำนวนเปลี่ยนตลอดใช้ `List<T>`

```csharp
List<string> items = ["Tape", "Water"];      // [ ] คือ collection expression
items.Add("Battery");                        // ต่อท้าย
items.Insert(0, "Flashlight");               // แทรกที่ตำแหน่ง 0
items.Remove("Water");                       // ลบตัวแรกที่ค่าตรงกัน
items.RemoveAt(0);                           // ลบตามตำแหน่ง
Console.WriteLine(items.Count);              // 2 ใช้ Count ไม่ใช่ Length
Console.WriteLine(items.Contains("Tape"));   // True
Console.WriteLine(string.Join(", ", items)); // Tape, Battery
```

`<string>` คือ **generic** บอกว่าลิสต์นี้เก็บ `string` เท่านั้น `T` ย่อมาจาก Type คอมไพเลอร์จึงกันไม่ให้ใส่ผิดชนิด

### เบื้องหลัง

ข้างใน `List<T>` คืออาร์เรย์ธรรมดาที่จองเผื่อไว้ เมื่อเต็มจะสร้างอาร์เรย์ใหม่ใหญ่ขึ้นประมาณสองเท่าแล้วคัดลอกไป

- `Add` ต่อท้าย: เร็ว (นาน ๆ ครั้งต้องย้ายบ้าน)
- `Insert(0, x)` และ `RemoveAt(0)`: ช้าเมื่อข้อมูลเยอะ เพราะต้องเลื่อนทุกตัว

| | อาร์เรย์ | `List<T>` |
|---|---|---|
| ขนาด | คงที่ | ยืดหดได้ |
| จำนวนสมาชิก | `.Length` | `.Count` |
| เหมาะกับ | จำนวนรู้แน่นอน | งานทั่วไป |

## 5. Reference: ตัวแปรคือที่อยู่

อาร์เรย์และลิสต์เป็น **reference type** ตัวแปรเก็บแค่ที่อยู่ ตัวข้อมูลอยู่บน heap

```csharp
int[] a = { 1, 2, 3 };
int[] b = a;                  // คัดลอก "ที่อยู่" ไม่ได้คัดลอกข้อมูล
b[0] = 99;
Console.WriteLine(a[0]);      // 99! เพราะ a กับ b ชี้ที่เดียวกัน

int[] copy = [.. a];          // .. คือกระจายสมาชิกมาสร้างชุดใหม่
copy[0] = 1;
Console.WriteLine(a[0]);      // ยังเป็น 99
```

```
a ──┐
    ├──▶ [ 99, 2, 3 ]
b ──┘
copy ──▶ [ 1, 2, 3 ]
```

ด้วยเหตุนี้ เมธอดที่รับอาร์เรย์แล้วแก้สมาชิก จึงมีผลกับของผู้เรียกด้วย ต่างจาก `int` ในบทที่ 7

## 6. อาร์เรย์สองมิติ

```csharp
char[,] map =
{
    { '.', '.', '#' },
    { '.', '@', '.' },
};
for (int row = 0; row < map.GetLength(0); row++)
{
    for (int col = 0; col < map.GetLength(1); col++)
    {
        Console.Write(map[row, col]);
    }
    Console.WriteLine();
}
```

`GetLength(0)` คือจำนวนแถว `GetLength(1)` คือจำนวนคอลัมน์

## 7. เรียงลำดับ

```csharp
List<int> scores = [50, 90, 70];
scores.Sort();
Console.WriteLine(string.Join(" ", scores));    // 50 70 90
scores.Reverse();
Console.WriteLine(string.Join(" ", scores));    // 90 70 50
```

ทั้งสองคำสั่งแก้ลิสต์ตัวเดิม ไม่ได้สร้างใหม่

## 8. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `IndexOutOfRangeException` | `i <= Length` หรือ index ผิด | ใช้ `i < Length` |
| `ArgumentOutOfRangeException` | เหมือนกัน แต่เป็น `List` | ตรวจ `Count` |
| `InvalidOperationException: Collection was modified` | เพิ่ม/ลบใน `foreach` | วน `for` จากท้ายมาหน้า |
| พิมพ์แล้วได้ `System.Int32[]` | `WriteLine(array)` | `string.Join(", ", array)` |
| แก้ตัวหนึ่ง อีกตัวเปลี่ยนด้วย | สองตัวแปรชี้ที่เดียวกัน | คัดลอกด้วย `[.. a]` |

**ลบระหว่างวน ให้วนจากท้าย** เพราะการลบทำให้ตัวหลัง ๆ เลื่อนมาข้างหน้า

```csharp
List<int> numbers = [1, 2, 2, 3];
for (int i = numbers.Count - 1; i >= 0; i--)
{
    if (numbers[i] == 2) numbers.RemoveAt(i);
}
Console.WriteLine(string.Join(" ", numbers));   // 1 3
```

## 9. สรุป

- index เริ่มที่ 0 ช่องสุดท้ายคือจำนวนลบหนึ่ง
- จำนวนคงที่ใช้อาร์เรย์ นอกนั้นใช้ `List<T>`
- `b = a` ไม่ได้คัดลอกข้อมูล

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 10. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: สถิติ** จาก `{ 36, 41, 29, 38, 44 }` หาค่าเฉลี่ย ต่ำสุด สูงสุด ด้วยลูป

**ข้อ 2: กลับด้าน** เขียนเมธอดคืนอาร์เรย์ใหม่ที่เรียงกลับกัน โดยไม่แก้ตัวเดิมและไม่ใช้ `Reverse`

**ข้อ 3: รายการเสบียง** เมนูคำสั่ง `add ชื่อ`, `remove ชื่อ`, `list`, `exit` (ใบ้: `cmd.StartsWith("add ")` และ `cmd[4..]` คือข้อความตั้งแต่ตำแหน่ง 4)

**ข้อ 4: นับเลขเต๋า** ทอย 6,000 ครั้ง นับว่าแต่ละหน้าออกกี่ครั้งด้วย `int[]`

**ข้อ 5: ลบค่าผิดปกติ** จากลิสต์ `[20, -5, 35, 180, 27]` ลบค่าที่ไม่อยู่ใน 0–100

**ข้อ 6: แผนที่** สร้าง `char[,]` ขนาด 4×6 เต็มด้วย `.` วาง `#` 3 จุด และ `@` 1 จุด แล้วเขียนเมธอดแสดงแผนที่

---

➡️ บทถัดไป: [บทที่ 9: สตริง](../lesson09-strings/README.md)

# บทที่ 7: เมธอด (Methods)

> **เป้าหมายของบทนี้**
> - แบ่งโปรแกรมเป็นเมธอดที่ตั้งชื่อได้และใช้ซ้ำได้
> - ใช้พารามิเตอร์และค่าที่ส่งกลับ
> - เข้าใจ call stack และการส่งค่าแบบคัดลอก
> - รู้จัก overloading, พารามิเตอร์เสริม, `out`, `ref` และ recursion

---

## 1. ทำไมต้องมีเมธอด

**เมธอด** คือชุดคำสั่งที่มีชื่อ คุณเรียกใช้มาตลอด เช่น `Console.WriteLine` บทนี้จะเขียนเอง

1. **ไม่ต้องเขียนซ้ำ** แก้ที่เดียวมีผลทุกที่
2. **อ่านง่าย** `CheckOxygen()` บอกว่าทำอะไร โดยไม่ต้องอ่านข้างใน
3. **แบ่งปัญหา** งานใหญ่เป็นงานย่อยที่ทดสอบแยกได้

เทียบกับ Arduino คือ "ฟังก์ชัน" C# เรียกฟังก์ชันที่อยู่ในคลาสว่าเมธอด ส่วนที่เขียนท้ายไฟล์ top-level แบบในบทนี้ ชื่อทางการคือ **local function** ซึ่งใช้งานเหมือนกัน

## 2. ประกาศและเรียกใช้

```csharp
Greet("ต้นกล้า");
Greet("MAYA");

void Greet(string name)
{
    Console.WriteLine($"สวัสดี {name}");
}
```

- `void` แปลว่าไม่ส่งค่ากลับ
- `name` ในวงเล็บคือ **พารามิเตอร์** ช่องรับข้อมูล
- `"MAYA"` ตอนเรียกคือ **อาร์กิวเมนต์** ค่าจริงที่ส่งเข้าไป
- ธรรมเนียม: ชื่อเมธอดใช้ **PascalCase** และขึ้นต้นด้วยคำกริยา
- ในไฟล์ top-level เรียกใช้ก่อนบรรทัดที่ประกาศได้

## 3. ส่งค่ากลับด้วย `return`

```csharp
double percent = Percent(37, 80);
Console.WriteLine($"{percent:F1}");   // 46.2

double Percent(int part, int total)
{
    if (total == 0) return 0;         // จบเมธอดทันที
    return (double)part / total * 100;
}
```

`return` ทำสองอย่าง คือ **ส่งค่า** และ **จบเมธอดทันที** ทุกเส้นทางต้องมี `return` ไม่อย่างนั้นเจอ `CS0161`
(ค่าจริงคือ 46.25 ส่วน `:F1` แสดงทศนิยมตำแหน่งเดียว)

### ส่งกลับ ไม่เหมือน แสดงผล

เมธอดที่ **คืนค่า** เอาไปคำนวณต่อ เก็บ หรือทดสอบได้ ส่วนเมธอดที่ `WriteLine` ข้างในทำได้แค่แสดง
แยกส่วน "คิด" ออกจากส่วน "แสดง" เป็นนิสัยที่ดี

### แบบย่อ

```csharp
Console.WriteLine(Square(9));
int Square(int x) => x * x;      // เมธอดที่มี expression เดียว
```

## 4. Call stack: เบื้องหลังการเรียก

เมื่อเรียกเมธอด ระบบสร้าง **stack frame** เก็บพารามิเตอร์ ตัวแปรข้างใน และตำแหน่งที่ต้องกลับไป วางซ้อนบนสุดของ stack เมื่อจบก็หยิบออก

```
                        ┌──────────┐
            ┌────────┐  │ Square   │  ┌────────┐
┌────────┐  │ Area   │  │ Area     │  │ Area   │  ┌────────┐
│ Main   │  │ Main   │  │ Main     │  │ Main   │  │ Main   │
└────────┘  └────────┘  └──────────┘  └────────┘  └────────┘
   เริ่ม      เรียก Area   เรียก Square   Square จบ   Area จบ
```

ตัวแปรในเมธอดจึงแยกขาดจากที่อื่น และหายไปเมื่อเมธอดจบ ใช้ชื่อซ้ำกับเมธอดอื่นได้
เวลาโปรแกรมพัง ข้อความ **stack trace** คือรายการ frame เหล่านี้ อ่านจากบนลงล่างคือจากจุดที่พังย้อนกลับไปหาคนเรียก

## 5. ส่งค่าแบบคัดลอก

```csharp
int fuel = 10;
AddFuel(fuel);
Console.WriteLine(fuel);      // ยังเป็น 10

void AddFuel(int amount)
{
    amount += 50;             // แก้แค่สำเนา
}
```

ค่าปกติส่งแบบ **pass by value** คือคัดลอก ถ้าอยากได้ค่าใหม่ ให้ `return` แล้วรับกลับ ซึ่งชัดเจนที่สุด

### `ref` และ `out`

```csharp
int energy = 10;
Boost(ref energy);
Console.WriteLine(energy);    // 60

if (TryDivide(10, 4, out double result)) Console.WriteLine(result);   // 2.5

void Boost(ref int value) => value += 50;

bool TryDivide(double a, double b, out double answer)
{
    answer = b == 0 ? 0 : a / b;    // out ต้องถูกกำหนดค่าก่อนจบ
    return b != 0;
}
```

`ref` ใช้ตัวแปรตัวเดียวกับผู้เรียก ส่วน `out` เป็นช่องส่งผลออก ใช้เท่าที่จำเป็น

### ส่งหลายค่ากลับด้วย tuple

```csharp
var (min, max) = Range(7, 3);
Console.WriteLine($"{min}-{max}");

(int Min, int Max) Range(int a, int b) => a < b ? (a, b) : (b, a);
```

## 6. พารามิเตอร์เสริมและชื่ออาร์กิวเมนต์

```csharp
Alert("ไฟดับ");
Alert("ไฟไหม้", level: 3);

void Alert(string message, int level = 1)
{
    Console.WriteLine($"[ระดับ {level}] {message}");
}
```

พารามิเตอร์ที่มีค่าเริ่มต้นต้องอยู่ท้ายสุด การเขียน `level: 3` ช่วยให้รู้ว่าเลข 3 คืออะไร

## 7. Overloading: ชื่อเดียว หลายแบบ

เมธอด **ในคลาส** มีชื่อซ้ำกันได้ถ้าพารามิเตอร์ต่างกัน เช่น `Console.WriteLine` มีแบบรับ `int`, `string`, `bool` คอมไพเลอร์เลือกให้จากชนิดที่ส่ง

```csharp
Console.WriteLine(Calc.Add(1, 2));
Console.WriteLine(Calc.Add(1.5, 2.5));

static class Calc
{
    public static int Add(int a, int b) => a + b;
    public static double Add(double a, double b) => a + b;
}
```

local function ทำ overload ไม่ได้ จึงต้องอยู่ในคลาส ส่วน `static` แปลว่าเรียกผ่านชื่อคลาสได้โดยไม่ต้องสร้างออบเจกต์ (บทที่ 10)

## 8. Recursion: เมธอดเรียกตัวเอง

```csharp
Console.WriteLine(Factorial(5));      // 120

long Factorial(int n)
{
    if (n <= 1) return 1;             // กรณีหยุด
    return n * Factorial(n - 1);      // ทำให้ปัญหาเล็กลง
}
```

ต้องมี **กรณีหยุด** ไม่อย่างนั้น frame จะซ้อนจนเต็มและเกิด `StackOverflowException` ซึ่งทำให้โปรแกรมดับทันที

## 9. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `CS0161: not all code paths return a value` | บางทางไม่มี `return` | เพิ่มให้ครบ |
| `CS7036` | ส่งอาร์กิวเมนต์ไม่ครบ | ดูพารามิเตอร์ที่ต้องมี |
| `CS1503` | ส่งผิดชนิด | แปลงชนิดก่อน |
| เรียกแล้วค่าไม่เปลี่ยน | ลืมรับค่าที่คืนมา | `fuel = AddFuel(fuel);` |
| `CS0128` | ประกาศ local function ชื่อซ้ำ | ย้ายเข้าคลาส หรือเปลี่ยนชื่อ |
| `CS8803: Top-level statements must precede...` | เขียนคำสั่งต่อท้าย `class` | ย้าย `class` ไปล่างสุดของไฟล์ |

## 10. สรุป

- เมธอดหนึ่งตัวควรทำ **เรื่องเดียว** และชื่อบอกได้ว่าทำอะไร
- คืนค่าดีกว่าแสดงผลข้างใน
- อาร์กิวเมนต์ถูกคัดลอก เว้นแต่ใช้ `ref` หรือ `out`
- recursion ต้องมีกรณีหยุด

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 11. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1:** `IsEven(int n)` คืน `bool` แล้วใช้แสดงเลขคู่ 1–10

**ข้อ 2:** `Max3(int a, int b, int c)` คืนค่ามากสุด โดยไม่ใช้ `Math.Max`

**ข้อ 3:** `ReadInt(string prompt, int min, int max)` ถามซ้ำจนกว่าจะได้จำนวนเต็มในช่วง เมธอดนี้จะมีประโยชน์ไปตลอดคอร์ส

**ข้อ 4:** `DrawLine(int length, char symbol = '-')` แล้ววาดกล่องหัวข้อ

**ข้อ 5:** `TryGetGrade(int score, out string grade)` คืน `false` ถ้าคะแนนอยู่นอก 0–100

**ข้อ 6:** `SumTo(int n)` แบบ recursion หาผลรวม 1 ถึง n

**ข้อ 7: แยกเมธอด** เขียนโค้ดนี้ใหม่ไม่ให้ซ้ำ

```csharp
double a = 100; Console.WriteLine($"ถัง A {a * 0.264172:F2} แกลลอน");
double b = 250; Console.WriteLine($"ถัง B {b * 0.264172:F2} แกลลอน");
double c = 75;  Console.WriteLine($"ถัง C {c * 0.264172:F2} แกลลอน");
```

---

➡️ บทถัดไป: [บทที่ 8: อาร์เรย์และลิสต์](../lesson08-arrays-lists/README.md)

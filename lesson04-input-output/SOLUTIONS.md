# เฉลยแบบฝึกหัด บทที่ 4

## ข้อ 1: ทักทาย

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("ชื่อ: ");
string name = Console.ReadLine() ?? "";
Console.Write("ยานที่อยากขับ: ");
string ship = Console.ReadLine() ?? "";

Console.WriteLine($"กัปตัน {name} พร้อมออกบินด้วยยาน {ship}");
```

## ข้อ 2: เครื่องคิดเลข

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("เลขตัวแรก: ");
double a = double.Parse(Console.ReadLine() ?? "");
Console.Write("เลขตัวที่สอง: ");
double b = double.Parse(Console.ReadLine() ?? "");

Console.WriteLine($"บวก {a + b}");
Console.WriteLine($"ลบ {a - b}");
Console.WriteLine($"คูณ {a * b}");
Console.WriteLine($"หาร {a / b:F2}");
```

**ประเด็น:** ใช้ `Parse` ได้เพราะโจทย์รับรองว่าพิมพ์ถูก งานจริงควรใช้ `TryParse` และเช็กตัวหาร ซึ่งทำได้สะดวกเมื่อเรียน `if` แล้ว

## ข้อ 3: ดัชนีมวลกาย

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("น้ำหนัก (กก.): ");
double weight = double.Parse(Console.ReadLine() ?? "");
Console.Write("ส่วนสูง (ซม.): ");
double heightCm = double.Parse(Console.ReadLine() ?? "");

double heightM = heightCm / 100;
double bmi = weight / (heightM * heightM);
Console.WriteLine($"BMI = {bmi:F1}");
```

**ประเด็น:** ต้องมีวงเล็บรอบ `heightM * heightM` ถ้าไม่มี จะหารแล้วคูณกลับ ได้น้ำหนักเท่าเดิม

## ข้อ 4: ใบเสร็จ

```csharp
decimal water = 12 * 15.50m;
decimal battery = 3 * 120m;
decimal tape = 1 * 45.25m;

Console.WriteLine($"{"Item",-10}{"Qty",5}{"Price",10}{"Total",12}");
Console.WriteLine($"{"Water",-10}{12,5}{15.50m,10:N2}{water,12:N2}");
Console.WriteLine($"{"Battery",-10}{3,5}{120m,10:N2}{battery,12:N2}");
Console.WriteLine($"{"Tape",-10}{1,5}{45.25m,10:N2}{tape,12:N2}");
Console.WriteLine($"{"Grand total",-25}{water + battery + tape,12:N2}");
```

## ข้อ 5: กันพัง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("รหัสประตู: ");
bool ok = int.TryParse(Console.ReadLine(), out int code);
Console.WriteLine(ok ? $"รับรหัส {code:D4}" : "รหัสไม่ถูกต้อง");
```

**ประเด็น:** `int` เก็บจำนวน ไม่ได้เก็บศูนย์ข้างหน้า `0042` กับ `42` จึงเป็นค่าเดียวกัน ถ้าศูนย์มีความหมายจริง เช่น เบอร์โทร ให้เก็บเป็น `string`

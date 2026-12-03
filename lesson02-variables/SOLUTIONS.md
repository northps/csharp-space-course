# เฉลยแบบฝึกหัด บทที่ 2

## ข้อ 1: บัตรประจำตัวนักบิน

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

string name = "ต้นกล้า";
int age = 15;
double heightMeters = 1.62;
bool isReady = true;

Console.WriteLine($"ชื่อ: {name}");
Console.WriteLine($"อายุ: {age} ปี");
Console.WriteLine($"สูง: {heightMeters} เมตร");
Console.WriteLine($"พร้อมบิน: {isReady}");
```

**ประเด็น:** อายุนับเป็นจำนวนเต็มจึงใช้ `int` ส่วนสูงมีทศนิยมจึงใช้ `double` และใช่/ไม่ใช่ใช้ `bool`

## ข้อ 2: สลับค่า

```csharp
int a = 3;
int b = 8;

int temp = a;   // จำค่า a ไว้ก่อนถูกทับ
a = b;
b = temp;

Console.WriteLine($"a={a} b={b}");
```

**ประเด็น:** ถ้าเขียน `a = b; b = a;` ค่า 3 จะหายไปตั้งแต่บรรทัดแรก ทั้งคู่จึงกลายเป็น 8

## ข้อ 3: ตัดกับปัด

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

double temperature = 21.78;
int cut = (int)temperature;
int rounded = (int)Math.Round(temperature);

Console.WriteLine($"ตัดทศนิยม: {cut}");    // 21
Console.WriteLine($"ปัดเศษ: {rounded}");   // 22
```

## ข้อ 4: ราคาเสบียง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

decimal pricePerBox = 49.75m;
int boxes = 3;
decimal total = pricePerBox * boxes;

Console.WriteLine($"ยอดรวม {total} บาท");  // 149.25
```

**ประเด็น:** `int` แปลงเป็น `decimal` ให้อัตโนมัติ เพราะไม่มีข้อมูลหาย แต่ `decimal` กับ `double` คำนวณด้วยกันตรง ๆ ไม่ได้

## ข้อ 5: debug

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int tankA = 100;
int tankB = 50;
Console.WriteLine("เชื้อเพลิงรวม " + (tankA + tankB));
```

**จุดผิด 3 จุด**
1. `"100"` เป็นข้อความ ใส่ใน `int` ไม่ได้
2. ขาด `;` หลัง `50`
3. ถ้าไม่มีวงเล็บ `+` จะทำจากซ้ายไปขวาและต่อเป็นข้อความ ได้ `10050` ข้อนี้คอมไพล์ผ่านแต่คำตอบผิด เรียกว่า **logic error**

## ข้อ 6: ล้นเมื่อไหร่

```csharp
int max = int.MaxValue;
long next = (long)max + 1;
Console.WriteLine(next);   // 2147483648
```

**ประเด็น:** ต้องแปลงเป็น `long` **ก่อนบวก** ถ้าเขียน `long next = max + 1;` การบวกยังทำแบบ `int` และล้นไปแล้วก่อนเก็บลง `long`

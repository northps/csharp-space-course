# เฉลยแบบฝึกหัด บทที่ 1

> ลองทำเองก่อนนะ! คำตอบของคุณไม่จำเป็นต้องเหมือนเฉลยทุกตัวอักษร ขอแค่ผลลัพธ์ถูกและเข้าใจว่าทำไมก็พอ

---

## ข้อ 1: แนะนำตัว

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;   // ให้แสดงภาษาไทยได้

Console.WriteLine("ชื่อ: สมชาย");
Console.WriteLine("ชอบ: เล่น Arduino");
Console.WriteLine("อยากเรียน C# เพราะอยากเขียนโปรแกรมบนคอมที่คุยกับบอร์ดได้");
```

**ประเด็น:** `WriteLine` แต่ละครั้งขึ้นบรรทัดใหม่ให้เอง และบรรทัดแรกต้องอยู่ *ก่อน* การแสดงภาษาไทยทุกครั้ง

---

## ข้อ 2: Write กับ WriteLine

```csharp
Console.Write("1 ");
Console.Write("2 ");
Console.WriteLine("3");
Console.WriteLine("4");
```

หรือ

```csharp
Console.Write("1 ");
Console.Write("2 ");
Console.Write("3");
Console.WriteLine();      // WriteLine ที่ไม่มีอาร์กิวเมนต์ = ขึ้นบรรทัดใหม่อย่างเดียว
Console.WriteLine("4");
```

**ประเด็น:** ช่องว่างระหว่างตัวเลขต้องใส่เองในข้อความ เพราะ `Write` ไม่เติมอะไรให้เลย

---

## ข้อ 3: กล่อง ASCII

แบบหลายบรรทัด:

```csharp
Console.WriteLine("+--------+");
Console.WriteLine("|   C#   |");
Console.WriteLine("+--------+");
```

แบบ `WriteLine` ครั้งเดียว:

```csharp
Console.WriteLine("+--------+\n|   C#   |\n+--------+");
```

**ประเด็น:** `\n` คือ "ขึ้นบรรทัดใหม่" ที่ฝังอยู่ในข้อความ

---

## ข้อ 4: escape sequence

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.WriteLine("ไฟล์อยู่ที่ \"C:\\programming_course\\c#-course\"");
Console.WriteLine("ชื่อ\tอายุ");
```

**ประเด็น:**
- `"` ข้างในข้อความต้องเขียนเป็น `\"` ไม่อย่างนั้นคอมไพเลอร์จะคิดว่าข้อความจบตรงนั้น
- `\` หนึ่งตัวต้องเขียนเป็น `\\` เพราะ `\` เดี่ยว ๆ คือจุดเริ่มของ escape sequence
  ถ้าเขียน `"C:\programming"` คอมไพเลอร์จะอ่าน `\p` แล้วฟ้อง `error CS1009: Unrecognized escape sequence`
- (แถม) C# มี **verbatim string** ที่ขึ้นต้นด้วย `@` ซึ่งไม่ตีความ `\` เหมาะกับ path:
  `@"C:\programming_course\c#-course"` ถ้าจะใส่ `"` ใน verbatim string ให้เขียนเป็น `""` (เครื่องหมายคำพูดสองตัว)

---

## ข้อ 5: ทำให้พังโดยตั้งใจ

ตำแหน่งบรรทัดและตัวอักษรขึ้นกับโค้ดของคุณ แต่รหัส error ควรเป็นประมาณนี้

| สิ่งที่ทำ | error ที่ได้ | ความหมาย |
|---|---|---|
| ลบ `;` | `CS1002: ; expected` | คาดว่าจะเจอ `;` |
| `console` | `CS0103: The name 'console' does not exist in the current context` | ไม่รู้จักชื่อนี้ (เพราะ case-sensitive) |
| ลบ `"` ตัวปิด | `CS1010: Newline in constant` (มักตามมาด้วย `CS1026: ) expected`, `CS1002`) | ข้อความไม่ได้ปิดก่อนจบบรรทัด |
| `Writeline` | `CS0117: 'Console' does not contain a definition for 'Writeline'` | คลาส Console ไม่มีเมธอดชื่อนี้ |

**ประเด็น:**
- ในกรณีที่ลบ `"` จะเห็น error หลายตัวจากความผิดพลาดเดียว แก้ตัวแรกตัวเดียว ตัวอื่นก็หายตาม
- ตอนพิมพ์ใน VS Code ที่มี C# Dev Kit จะเห็น **เส้นหยักสีแดง** ทันทีโดยไม่ต้องรัน เพราะ VS Code เรียกคอมไพเลอร์ Roslyn ตัวเดียวกันอยู่เบื้องหลังตลอดเวลา

---

## ข้อ 6: ส่องเบื้องหลัง

1. ในโฟลเดอร์ `bin\Debug\net10.0` จะเจอไฟล์ประมาณนี้
   - `my-hello.dll` คือโปรแกรมของเราในรูป **IL**
   - `my-hello.exe` คือ **apphost** ตัวเปิดเล็ก ๆ สำหรับ Windows ที่ไปหา .NET Runtime แล้วสั่งรัน `.dll`
   - `my-hello.pdb` เก็บข้อมูลสำหรับ debug ว่า IL ตรงไหนมาจากบรรทัดไหนของ `.cs`
   - `my-hello.runtimeconfig.json` บอกว่าโปรแกรมนี้ต้องใช้ .NET Runtime รุ่นไหน
   - `my-hello.deps.json` เป็นรายการไลบรารีที่โปรแกรมพึ่งพา
2. `dotnet bin\Debug\net10.0\my-hello.dll` รันได้และได้ผลเหมือน `dotnet run`
3. `my-hello.exe` ก็รันได้ (ถ้าดับเบิลคลิก หน้าต่างอาจปิดเร็วมากจนมองไม่ทัน เพราะโปรแกรมจบทันที จึงควรรันจากเทอร์มินัล)
4. **ได้ผลแบบเดิม** เพราะ `.dll` เป็นผลจากการคอมไพล์ *ครั้งล่าสุด* การแก้ `.cs` ไม่ได้เปลี่ยน `.dll` จนกว่าจะ build ใหม่
   ส่วน `dotnet run` จะ build ให้ก่อนทุกครั้ง จึงเห็นผลใหม่เสมอ
   (เหมือน Arduino: แก้ sketch แล้วต้องกด Upload ใหม่ ไม่อย่างนั้นบอร์ดก็รันโค้ดเก่า)

---

## ข้อ 7: คำถามความเข้าใจ

**1. IL ต่างจาก machine code อย่างไร และทำไมไม่คอมไพล์ตรง ๆ**
machine code ผูกกับ CPU ตระกูลเดียว ส่วน IL เป็นภาษากลางที่ไม่ผูกกับ CPU ใดเลย
ตอนรัน CLR จะใช้ JIT แปลง IL เป็น machine code ของเครื่องนั้น
ข้อดีคือ `.dll` ไฟล์เดียวรันได้หลายระบบปฏิบัติการและหลาย CPU, CLR ตรวจความปลอดภัยและจัดการหน่วยความจำ (GC) ให้ได้ และ JIT ปรับแต่งให้เข้ากับ CPU จริงได้
ส่วน Arduino มีทรัพยากรน้อยมาก (RAM 2 KB บน Uno) จึงต้องคอมไพล์ตรงเป็น machine code ล่วงหน้า ไม่มีที่ให้ runtime อยู่

**2. เพื่อนมีแค่ Runtime**
- **รันได้** ถ้า Runtime รุ่นตรงกัน (ในที่นี้คือ .NET 10) เพราะ Runtime มี CLR + JIT สำหรับรัน IL อยู่แล้ว
- **build ใหม่ไม่ได้** เพราะคอมไพเลอร์ Roslyn และคำสั่ง `dotnet build` อยู่ใน **SDK** เท่านั้น

**3. `Console` เป็นส่วนของภาษาไหม**
ไม่ใช่ ภาษา C# มีแค่ไวยากรณ์ (เช่น `;`, `class`, `if`) กับคำสงวนต่าง ๆ
ส่วน `Console` เป็นคลาสใน **BCL (Base Class Library)** ของ .NET อยู่ใน namespace `System`
เทียบกับ Arduino ได้ว่า `Serial` ก็มาจากไลบรารี Arduino core ไม่ได้มาจากภาษา C++

# คอร์ส C# จากศูนย์

คอร์สนี้สอนภาษา C# ตั้งแต่ยังไม่เคยเขียนโปรแกรมเลย จนเขียนโปรแกรมเล็ก ๆ ได้เองครบวงจร
เนื้อหาเป็นภาษาไทย ส่วนชื่อในโค้ด (identifier) เป็นภาษาอังกฤษตามธรรมเนียมของโปรแกรมเมอร์

## วิธีเรียน

1. ติดตั้งเครื่องมือตาม [SETUP.md](SETUP.md) ก่อน
2. เรียนทีละบท ตามลำดับ เพราะแต่ละบทต่อยอดจากบทก่อนหน้า
3. ในแต่ละบท:
   - อ่าน `README.md` ของบทนั้นให้จบ
   - **พิมพ์โค้ดเอง** ห้ามก๊อปวาง เพราะนิ้วต้องจำ syntax ด้วย
   - รันโปรเจกต์ตัวอย่างด้วย `dotnet run`
   - ทำแบบฝึกหัดเองก่อน แล้วค่อยเปิด `SOLUTIONS.md` เทียบ
4. ทำแบบฝึกหัดเสร็จแล้วค่อยไปบทถัดไป

## เกมฝึกเขียนโค้ด: NORTHSTAR-7 หนีออกจากยาน

เกม 3 มิติคู่กับบทเรียน ตอนนี้มีด่านของบทที่ 1 (ด่านของบทอื่นจะตามมา) ยานอวกาศชนอุกกาบาต ต้อง **พิมพ์โค้ด C# จริง** ที่เทอร์มินัลในยานเพื่อกู้ระบบและหนีออกไปทีละห้อง
เล่นคนเดียวได้ หรือ **เล่นสองคนพร้อมกัน** ผ่านรหัสห้อง เกมคอมไพล์โค้ดด้วยคอมไพเลอร์ C# ตัวจริงในเบราว์เซอร์ จึงได้รหัส error แบบเดียวกับ `dotnet run`

👉 [เข้าเล่นเกม](space-escape/)

แนะนำให้เรียนบทเรียนและทำแบบฝึกหัดก่อน แล้วค่อยเข้าด่านของบทนั้นกับเพื่อน

## โครงสร้างของแต่ละบท

```
lessonNN-ชื่อบท/
├── README.md          ← เนื้อหาบทเรียน (อธิบาย + ข้อผิดพลาดที่พบบ่อย + แบบฝึกหัด)
├── SOLUTIONS.md       ← เฉลยแบบฝึกหัด
├── lessonNN-....csproj← ไฟล์โปรเจกต์ (สร้างด้วย dotnet new console)
├── Program.cs         ← โค้ดตัวอย่างที่รันได้
└── sample-input.txt   ← ข้อมูลตัวอย่าง (เฉพาะบทที่รับข้อมูลจากคีย์บอร์ด)
```

วิธีรันตัวอย่างของบทไหนก็ได้:

```powershell
cd "C:\programming_course\c#-course\lesson01-hello-world"
```

```powershell
dotnet run
```

## หลักสูตร

| บท | หัวข้อ | สิ่งที่จะได้เรียน | สถานะ |
|---|---|---|---|
| 01 | [โปรแกรมคืออะไร และ Hello World](lesson01-hello-world/README.md) | โปรแกรม, คอมไพเลอร์, .NET, CLR, IL, JIT, โปรเจกต์แรก | ✅ พร้อมเรียน |
| 02 | [ตัวแปรและชนิดข้อมูล (Variables & Types)](lesson02-variables/README.md) | `int`, `double`, `string`, `bool`, `char`, หน่วยความจำ, `var` | ✅ พร้อมเรียน |
| 03 | [ตัวดำเนินการ (Operators)](lesson03-operators/README.md) | คณิตศาสตร์, การเปรียบเทียบ, ตรรกะ, ลำดับการคำนวณ | ✅ พร้อมเรียน |
| 04 | [รับและแสดงผล (Input / Output)](lesson04-input-output/README.md) | `Console.ReadLine`, การแปลงชนิดข้อมูล, string interpolation | ✅ พร้อมเรียน |
| 05 | [เงื่อนไข (Conditions)](lesson05-conditions/README.md) | `if`, `else`, `switch`, pattern matching เบื้องต้น | ✅ พร้อมเรียน |
| 06 | [การวนซ้ำ (Loops)](lesson06-loops/README.md) | `for`, `while`, `do-while`, `foreach`, `break`, `continue` | ✅ พร้อมเรียน |
| 07 | [เมธอด (Methods)](lesson07-methods/README.md) | พารามิเตอร์, ค่าที่ส่งกลับ, overloading, call stack | ✅ พร้อมเรียน |
| 08 | [อาร์เรย์และลิสต์ (Arrays & Lists)](lesson08-arrays-lists/README.md) | `int[]`, `List<T>`, index, การวนลูปผ่านข้อมูล | ✅ พร้อมเรียน |
| 09 | [สตริง (Strings)](lesson09-strings/README.md) | immutability, เมธอดของ string, `StringBuilder` | ✅ พร้อมเรียน |
| 10 | [คลาสและออบเจกต์ (Classes & Objects)](lesson10-classes-objects/README.md) | class, object, constructor, stack กับ heap | ✅ พร้อมเรียน |
| 11 | [การห่อหุ้ม (Encapsulation)](lesson11-encapsulation/README.md) | `private`/`public`, property, ทำไมต้องซ่อนข้อมูล | ✅ พร้อมเรียน |
| 12 | [การสืบทอดและพหุสัณฐาน (Inheritance & Polymorphism)](lesson12-inheritance-polymorphism/README.md) | `: base`, `virtual`/`override`, `abstract` | ✅ พร้อมเรียน |
| 13 | [อินเทอร์เฟซ (Interfaces)](lesson13-interfaces/README.md) | `interface`, การเขียนโค้ดผ่านสัญญา | ✅ พร้อมเรียน |
| 14 | [ข้อยกเว้น (Exceptions)](lesson14-exceptions/README.md) | `try`/`catch`/`finally`, `throw`, การออกแบบรับมือข้อผิดพลาด | ✅ พร้อมเรียน |
| 15 | [Collections และ LINQ](lesson15-collections-linq/README.md) | `Dictionary`, `HashSet`, `Where`, `Select`, lambda | ✅ พร้อมเรียน |
| 16 | [ไฟล์ (Files)](lesson16-files/README.md) | อ่าน/เขียนไฟล์ข้อความ, `using`, path | ✅ พร้อมเรียน |
| 17 | [พื้นฐาน async](lesson17-async/README.md) | `async`/`await`, `Task`, ทำไมโปรแกรมต้องไม่ "ค้าง" | ✅ พร้อมเรียน |
| 18 | [โปรเจกต์สุดท้าย](lesson18-final-project/README.md) | รวมทุกบทเป็นแอปเล็ก ๆ หนึ่งตัว | ✅ พร้อมเรียน |


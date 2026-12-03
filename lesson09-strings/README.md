# บทที่ 9: สตริง (Strings)

> **เป้าหมายของบทนี้**
> - เข้าใจว่า `string` แก้ไขไม่ได้ (immutable) และทำไมออกแบบแบบนั้น
> - ใช้เมธอดสำคัญ: ค้นหา ตัด แยก แทนที่
> - ใช้ `StringBuilder` เมื่อประกอบข้อความจำนวนมาก
> - รู้ข้อควรระวังเรื่อง Unicode และภาษาไทย

---

## 1. `string` คือลำดับของ `char`

```csharp
string ship = "NORTHSTAR";
Console.WriteLine(ship.Length);    // 9
Console.WriteLine(ship[0]);        // N
Console.WriteLine(ship[^1]);       // R
Console.WriteLine(ship[0..5]);     // NORTH ตำแหน่ง 0 ถึงก่อน 5
Console.WriteLine(ship[5..]);      // STAR
```

อ่านแบบอาร์เรย์ได้ แต่ **แก้ไม่ได้** `ship[0] = 'X'` เจอ `CS0200`

## 2. Immutable: สร้างแล้วไม่เปลี่ยน

```csharp
string name = "maya";
name.ToUpper();                    // ผลลัพธ์ถูกทิ้ง!
Console.WriteLine(name);           // maya
name = name.ToUpper();             // ต้องรับค่ากลับ
Console.WriteLine(name);           // MAYA
```

ทุกเมธอดของ `string` **คืนข้อความใหม่** ไม่แตะตัวเดิม เหตุผลที่ออกแบบแบบนี้

- แบ่งกันใช้ได้ปลอดภัย ไม่มีใครแอบแก้ข้อความของเรา
- ใช้เป็นกุญแจใน `Dictionary` ได้ (บทที่ 15) เพราะค่าไม่เปลี่ยน
- ข้อความตายตัวที่เหมือนกันในโค้ดใช้หน่วยความจำร่วมกันได้

`string` เป็น reference type แต่ `==` ถูกกำหนดให้เทียบ **เนื้อหา** จึงใช้ได้ตามสัญชาตญาณ

## 3. เมธอดที่ใช้บ่อย

| เมธอด | ตัวอย่าง | ผล |
|---|---|---|
| `Trim()` | `"  hi ".Trim()` | `"hi"` |
| `ToUpper()` `ToLower()` | `"Hi".ToUpper()` | `"HI"` |
| `Contains` | `"MAYDAY".Contains("DAY")` | `true` |
| `StartsWith` `EndsWith` | `"log.txt".EndsWith(".txt")` | `true` |
| `IndexOf` | `"A:B".IndexOf(':')` | `1` (ไม่เจอได้ `-1`) |
| `Replace` | `"a-b-c".Replace("-", " ")` | `"a b c"` |
| `Split` | `"1,2,3".Split(',')` | `["1", "2", "3"]` |
| `string.Join` | `string.Join("-", parts)` | รวมเป็นข้อความเดียว |
| `PadLeft` | `"7".PadLeft(3, '0')` | `"007"` |

```csharp
string log = "2031-05-01;ERROR;Oxygen low";
string[] parts = log.Split(';');
Console.WriteLine($"[{parts[1]}] {parts[2]}");     // [ERROR] Oxygen low
```

### ตรวจข้อความว่าง

```csharp
string? input = "   ";
Console.WriteLine(string.IsNullOrWhiteSpace(input));   // True ครอบคลุม null, "" และช่องว่างล้วน
```

### เทียบโดยไม่สนตัวพิมพ์

```csharp
bool same = string.Equals("Open", "OPEN", StringComparison.OrdinalIgnoreCase);
Console.WriteLine(same);   // True
```

## 4. ทำงานกับ `char`

```csharp
char c = '7';
Console.WriteLine(char.IsDigit(c));       // True
Console.WriteLine(char.IsLetter('x'));    // True
Console.WriteLine(c - '0');               // 7 แปลงอักขระตัวเลขเป็นค่า
Console.WriteLine((char)('A' + 2));       // C
Console.WriteLine((int)'A');              // 65
```

`char` คือเลขรหัส จึงบวกลบได้ ตัวอักษรอังกฤษเรียงต่อกัน `'A' + 2` จึงเป็น `'C'` เทคนิคนี้ใช้ทำรหัสลับในแบบฝึกหัด

## 5. `StringBuilder`: ประกอบข้อความยาว

```csharp
using System.Text;

var sb = new StringBuilder();
for (int i = 1; i <= 5; i++)
{
    sb.Append(i).Append(' ');
}
sb.AppendLine("ปล่อยยาน");
Console.Write(sb.ToString());
```

ถ้าใช้ `text += x` ในลูป 10,000 รอบ แต่ละรอบต้องสร้างข้อความใหม่และคัดลอกของเก่าทั้งหมด งานโตแบบกำลังสอง
`StringBuilder` มีพื้นที่ที่แก้ได้จึงต่อได้เลย

**กฎง่าย ๆ:** ต่อไม่กี่ชิ้นใช้ `$"..."`, รวมลิสต์ใช้ `string.Join`, ต่อในลูปจำนวนมากใช้ `StringBuilder`

## 6. Unicode และภาษาไทย

```csharp
Console.WriteLine("ที่".Length);       // 3 คือ ท + ี + ่
Console.WriteLine("🚀".Length);        // 2 อีโมจินี้ใช้ char สองหน่วย
```

`Length` นับหน่วย UTF-16 ไม่ใช่จำนวนตัวที่ตาเห็น การกลับข้อความหรือตัดกลางคำไทยด้วย index จึงอาจทำให้สระ/วรรณยุกต์หลุด
ถ้าต้องนับตามที่ตาเห็น ใช้ `new System.Globalization.StringInfo("ที่").LengthInTextElements`

## 7. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| เรียก `Replace` แล้วข้อความไม่เปลี่ยน | ไม่ได้รับค่ากลับ | `s = s.Replace(...)` |
| `NullReferenceException` | ตัวแปรเป็น `null` | `IsNullOrWhiteSpace` หรือ `?? ""` |
| `IndexOutOfRangeException` หลัง `Split` | ข้อมูลมีไม่ครบช่อง | ตรวจ `parts.Length` ก่อน |
| `ArgumentOutOfRangeException` | ช่วง `[a..b]` เกินความยาว | ตรวจ `Length` |
| `'a' + 'b'` ได้ 195 | `char + char` คือบวกเลข | ใช้ `$"{x}{y}"` |

## 8. สรุป

- `string` แก้ไม่ได้ ทุกเมธอดคืนข้อความใหม่
- `Split` กับ `Join` เป็นคู่กลับกัน
- ตรวจจำนวนชิ้นหลัง `Split` เสมอ
- ต่อข้อความในลูปมาก ๆ ใช้ `StringBuilder`

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 9. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: นับสระอังกฤษ** นับ a e i o u ใน `"Northstar calling base"` ไม่สนตัวพิมพ์

**ข้อ 2: Palindrome** เขียน `IsPalindrome(string)` สำหรับภาษาอังกฤษ ไม่สนตัวพิมพ์และช่องว่าง เช่น `Race car` ได้ `True`

**ข้อ 3: อ่าน log** แยก `"12:05|WARN|Engine hot"` และ `"broken line"` ถ้ารูปแบบผิดให้แจ้ง ห้ามพัง

**ข้อ 4: รหัสซีซาร์** เขียน `Encrypt(string text, int shift)` เลื่อนตัวอักษร A–Z ไป shift ตำแหน่งแบบวนรอบ ตัวอื่นคงเดิม แล้วถอดรหัสกลับด้วยเมธอดเดียวกัน

**ข้อ 5: รหัสผ่าน** ตรวจว่ารหัสยาว 8 ขึ้นไป มีตัวพิมพ์ใหญ่ และมีตัวเลข บอกทุกข้อที่ไม่ผ่าน

**ข้อ 6: แถบสถานะ** เขียน `Bar(int percent)` คืนข้อความแบบ `[#######---] 70%` (ใบ้: `new string('#', 7)`)

---

➡️ บทถัดไป: [บทที่ 10: คลาสและออบเจกต์](../lesson10-classes-objects/README.md)

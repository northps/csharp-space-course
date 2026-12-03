# เฉลยแบบฝึกหัด บทที่ 9

## ข้อ 1: นับสระ

```csharp
string text = "Northstar calling base";
int count = 0;
foreach (char c in text.ToLower())
{
    if ("aeiou".Contains(c)) count++;
}
Console.WriteLine(count);   // 6
```

## ข้อ 2: Palindrome

```csharp
Console.WriteLine(IsPalindrome("Race car"));    // True
Console.WriteLine(IsPalindrome("Northstar"));   // False

bool IsPalindrome(string text)
{
    string clean = text.Replace(" ", "").ToLower();
    for (int i = 0; i < clean.Length / 2; i++)
    {
        if (clean[i] != clean[clean.Length - 1 - i]) return false;
    }
    return true;
}
```

**ประเด็น:** เทียบหัวกับท้ายเข้าหากลาง วนแค่ครึ่งเดียวพอ

## ข้อ 3: อ่าน log

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

ShowLog("12:05|WARN|Engine hot");
ShowLog("broken line");

void ShowLog(string line)
{
    string[] parts = line.Split('|');
    if (parts.Length != 3)
    {
        Console.WriteLine($"รูปแบบผิด: {line}");
        return;
    }
    Console.WriteLine($"เวลา {parts[0]} ระดับ {parts[1]} ข้อความ {parts[2]}");
}
```

## ข้อ 4: รหัสซีซาร์

```csharp
string secret = Encrypt("HELLO XYZ", 3);
Console.WriteLine(secret);               // KHOOR ABC
Console.WriteLine(Encrypt(secret, -3));  // HELLO XYZ

string Encrypt(string text, int shift)
{
    var sb = new System.Text.StringBuilder();
    foreach (char c in text)
    {
        if (c is >= 'A' and <= 'Z')
        {
            int position = ((c - 'A' + shift) % 26 + 26) % 26;   // +26 กันค่าติดลบ
            sb.Append((char)('A' + position));
        }
        else
        {
            sb.Append(c);
        }
    }
    return sb.ToString();
}
```

**ประเด็น:** แปลงตัวอักษรเป็นตำแหน่ง 0–25 เลื่อนแล้ว `% 26` ให้วนรอบ และ `%` ของเลขติดลบใน C# ติดลบได้ จึงต้องบวก 26 แล้ว `%` อีกครั้ง
(รหัสนี้ถอดได้ง่ายมาก ใช้ฝึกเท่านั้น ห้ามใช้ปกป้องข้อมูลจริง)

## ข้อ 5: รหัสผ่าน

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Check("abc");
Check("Northstar7");

void Check(string password)
{
    bool hasUpper = false, hasDigit = false;
    foreach (char c in password)
    {
        if (char.IsUpper(c)) hasUpper = true;
        if (char.IsDigit(c)) hasDigit = true;
    }

    List<string> problems = [];
    if (password.Length < 8) problems.Add("สั้นกว่า 8 ตัว");
    if (!hasUpper) problems.Add("ไม่มีตัวพิมพ์ใหญ่");
    if (!hasDigit) problems.Add("ไม่มีตัวเลข");

    Console.WriteLine(problems.Count == 0 ? $"{password}: ผ่าน" : $"{password}: {string.Join(", ", problems)}");
}
```

**ประเด็น:** ใช้ `if` แยกกัน ไม่ใช้ `else if` เพราะต้องการรายงานทุกข้อ

## ข้อ 6: แถบสถานะ

```csharp
Console.WriteLine(Bar(70));
Console.WriteLine(Bar(0));
Console.WriteLine(Bar(150));

string Bar(int percent)
{
    percent = Math.Clamp(percent, 0, 100);    // บีบให้อยู่ในช่วง
    int filled = percent / 10;
    return $"[{new string('#', filled)}{new string('-', 10 - filled)}] {percent}%";
}
```

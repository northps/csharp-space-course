# เฉลยแบบฝึกหัด บทที่ 3

## ข้อ 1: นาฬิกานับถอยหลัง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int totalSeconds = 9045;
int hours = totalSeconds / 3600;
int minutes = totalSeconds % 3600 / 60;   // เอาเศษที่เหลือจากชั่วโมงมาแบ่งเป็นนาที
int seconds = totalSeconds % 60;

Console.WriteLine($"{hours} ชั่วโมง {minutes} นาที {seconds} วินาที");  // 2 30 45
```

**ประเด็น:** `%` กับ `/` มีลำดับเท่ากัน จึงทำจากซ้ายไปขวา ที่นี่การหารจำนวนเต็มแบบตัดเศษเป็นสิ่งที่เราต้องการพอดี

## ข้อ 2: เปอร์เซ็นต์เชื้อเพลิง

```csharp
int used = 37;
int capacity = 80;
double percent = (double)used / capacity * 100;
Console.WriteLine(percent);   // 46.25
```

**ประเด็น:** ถ้าเขียน `used / capacity * 100` จะได้ 0 เพราะ `37 / 80` แบบ `int` เป็น 0 ไปแล้ว

## ข้อ 3: ขึ้นยานได้ไหม

```csharp
int age = 15;
bool hasTicket = false;
bool isCrew = true;

bool canBoard = age >= 12 && (hasTicket || isCrew);
Console.WriteLine(canBoard);   // True
```

**ประเด็น:** ถ้าไม่ใส่วงเล็บ `&&` จะทำก่อน `||` กลายเป็น "(อายุถึงและมีตั๋ว) หรือเป็นลูกเรือ" ลูกเรืออายุ 5 ขวบก็จะขึ้นได้

## ข้อ 4: คู่หรือคี่

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int number = -7;
string kind = number % 2 == 0 ? "เลขคู่" : "เลขคี่";
Console.WriteLine($"{number} เป็น{kind}");
```

**ประเด็น:** ให้เทียบกับ 0 อย่าเทียบ `== 1` เพราะ `-7 % 2` ได้ `-1`

## ข้อ 5: แปลงอุณหภูมิ

```csharp
double fahrenheit = 98.6;
double celsius = (fahrenheit - 32) * 5 / 9;
Console.WriteLine(Math.Round(celsius, 1));   // 37

double wrong = (fahrenheit - 32) * (5 / 9);
Console.WriteLine(wrong);                    // 0 เพราะ 5 / 9 เป็น int หาร int ได้ 0
```

## ข้อ 6: debug

```csharp
int distance = 5;
int hours = 2;
double speed = (double)distance / hours;
Console.WriteLine(speed);   // 2.5
```

**ประเด็น:** การเก็บผลลง `double` ไม่ช่วย เพราะการหารแบบ `int` เกิดขึ้นก่อนการเก็บค่า

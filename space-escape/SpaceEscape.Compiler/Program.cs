using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

// จุดเริ่มต้นของ WebAssembly: ไม่ต้องทำอะไร แค่รอให้ JavaScript เรียก Runner
Console.WriteLine("SpaceEscape compiler ready");

public static partial class Runner
{
    static readonly List<MetadataReference> References = LoadReferences();

    // using ที่ใส่ให้อัตโนมัติ เหมือน <ImplicitUsings>enable</ImplicitUsings> ในโปรเจกต์จริง
    const string GlobalUsings = """
        global using System;
        global using System.Collections.Generic;
        global using System.IO;
        global using System.Linq;
        global using System.Threading;
        global using System.Threading.Tasks;
        """;

    static List<MetadataReference> LoadReferences()
    {
        var asm = typeof(Runner).Assembly;
        var list = new List<MetadataReference>();
        foreach (var name in asm.GetManifestResourceNames().Where(n => n.StartsWith("ref/")))
        {
            using var s = asm.GetManifestResourceStream(name)!;
            using var ms = new MemoryStream();
            s.CopyTo(ms);
            list.Add(MetadataReference.CreateFromImage(ms.ToArray()));
        }
        return list;
    }

    /// <summary>
    /// คอมไพล์และรันโค้ดของผู้เล่น ส่งผลกลับเป็น JSON:
    /// { ok, diagnostics: [{severity,id,line,col,message}], output, runtimeError }
    /// </summary>
    [JSExport]
    public static string CompileAndRun(string code, string stdin)
    {
        var diagnostics = new List<object>();
        try
        {
            var parseOptions = new CSharpParseOptions(LanguageVersion.Latest);
            var userTree = CSharpSyntaxTree.ParseText(code, parseOptions, path: "Program.cs", encoding: Encoding.UTF8);
            userTree = new BrowserSafeRewriter().Visit(userTree.GetRoot()).SyntaxTree.WithFilePath("Program.cs");
            var usingsTree = CSharpSyntaxTree.ParseText(GlobalUsings, parseOptions, path: "GlobalUsings.cs");
            var inputTree = CSharpSyntaxTree.ParseText(InputShim, parseOptions, path: "InputShim.cs");

            var compilation = CSharpCompilation.Create(
                "PlayerProgram",
                new[] { usingsTree, inputTree, userTree },
                References,
                new CSharpCompilationOptions(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable));

            using var pe = new MemoryStream();
            var result = compilation.Emit(pe);

            foreach (var d in result.Diagnostics.Where(d => d.Severity >= DiagnosticSeverity.Warning)
                                                .OrderBy(d => d.Location.SourceSpan.Start))
            {
                var pos = d.Location.GetLineSpan().StartLinePosition;
                diagnostics.Add(new
                {
                    severity = d.Severity == DiagnosticSeverity.Error ? "error" : "warning",
                    id = d.Id,
                    line = pos.Line + 1,
                    col = pos.Character + 1,
                    message = d.GetMessage(),
                });
            }

            if (!result.Success)
                return Json(new { ok = false, diagnostics, output = "", runtimeError = (string?)null });

            // รันโปรแกรม: ดักข้อความที่ Console.Write ออกมา และป้อน input ให้ Console.ReadLine
            var assembly = Assembly.Load(pe.ToArray());
            var output = new StringWriter();
            var oldOut = Console.Out;
            string? runtimeError = null;
            Console.SetOut(output);
            assembly.GetType("__Input")!.GetField("Reader")!.SetValue(null, new StringReader(stdin ?? ""));
            try
            {
                var entry = assembly.EntryPoint!;
                var args = entry.GetParameters().Length == 1 ? new object[] { Array.Empty<string>() } : null;
                var ret = entry.Invoke(null, args);
                if (ret is Task t) t.GetAwaiter().GetResult();
            }
            catch (TargetInvocationException ex) when (ex.InnerException is not null)
            {
                runtimeError = $"{ex.InnerException.GetType().Name}: {ex.InnerException.Message}";
            }
            catch (Exception ex)
            {
                runtimeError = $"{ex.GetType().Name}: {ex.Message}";
            }
            finally
            {
                Console.SetOut(oldOut);
            }

            return Json(new { ok = true, diagnostics, output = output.ToString(), runtimeError });
        }
        catch (Exception ex)
        {
            return Json(new { ok = false, diagnostics, output = "", runtimeError = "Compiler crashed: " + ex.Message });
        }
    }

    static string Json(object o) => JsonSerializer.Serialize(o);

    // Console.ReadLine ใช้ในเบราว์เซอร์ไม่ได้ จึงเปลี่ยนให้อ่านจาก input ที่เกมเตรียมไว้แทน
    // ชื่อ "__Input" ยาว 7 ตัวอักษรเท่ากับ "Console" ตำแหน่งคอลัมน์ใน error จึงยังตรงกับโค้ดที่ผู้เล่นพิมพ์
    const string InputShim = """
        internal static class __Input
        {
            public static System.IO.TextReader Reader = System.IO.TextReader.Null;
            public static string? ReadLine() => Reader.ReadLine();
            public static int Read() => Reader.Read();
        }
        """;

    /// <summary>
    /// คำสั่งบางอย่างใช้ในเบราว์เซอร์ไม่ได้ (เช่นตั้ง Console.OutputEncoding)
    /// แต่ผู้เรียนพิมพ์ตามบทเรียนได้ เราจึงตัดทิ้งเงียบ ๆ ก่อนคอมไพล์ (เบราว์เซอร์ใช้ UTF-8 อยู่แล้ว)
    /// </summary>
    sealed class BrowserSafeRewriter : CSharpSyntaxRewriter
    {
        public override SyntaxNode? VisitExpressionStatement(ExpressionStatementSyntax node)
        {
            if (node.Expression is AssignmentExpressionSyntax a &&
                a.Left.ToString().Replace(" ", "").EndsWith("Console.OutputEncoding"))
                return SyntaxFactory.EmptyStatement().WithTriviaFrom(node);
            return base.VisitExpressionStatement(node);
        }

        public override SyntaxNode? VisitInvocationExpression(InvocationExpressionSyntax node)
        {
            if (node.Expression is MemberAccessExpressionSyntax m &&
                m.Name.Identifier.Text is "ReadLine" or "Read" &&
                m.Expression.ToString() is "Console" or "System.Console")
            {
                var target = m.Expression.ToString() == "Console"
                    ? (ExpressionSyntax)SyntaxFactory.IdentifierName("__Input")
                    : SyntaxFactory.ParseExpression("global::__Input");
                node = node.WithExpression(m.WithExpression(target.WithTriviaFrom(m.Expression)));
            }
            return base.VisitInvocationExpression(node);
        }
    }
}

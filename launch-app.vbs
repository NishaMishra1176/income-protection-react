Set WshShell = CreateObject("WScript.Shell")

' Check if port 5173 is listening
Set oExec = WshShell.Exec("cmd.exe /c netstat -ano | findstr :5173 | findstr LISTENING")
Do While oExec.Status = 0
    WScript.Sleep 100
Loop
strOutput = oExec.StdOut.ReadAll()

' If not listening, start Vite background runner
If InStr(strOutput, "LISTENING") = 0 Then
    WshShell.CurrentDirectory = "c:\Users\ADITYA MISHRA\Downloads\income-protection-react"
    WshShell.Run "cmd.exe /c npm.cmd run dev -- --host 0.0.0.0", 0, False
    WScript.Sleep 2500
End If

' Open default browser
WshShell.Run "http://localhost:5173"

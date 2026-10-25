Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "c:\Users\ADITYA MISHRA\Downloads\income-protection-react"
WshShell.Run "cmd /c npm.cmd run dev -- --host 0.0.0.0", 0, False

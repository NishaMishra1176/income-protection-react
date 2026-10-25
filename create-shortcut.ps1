$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = "C:\Users\ADITYA MISHRA\OneDrive\Desktop\Income Protection Platform.lnk"
$Shortcut = $WshShell.CreateShortcut($DesktopPath)
$Shortcut.TargetPath = "wscript.exe"
$Shortcut.Arguments = """c:\Users\ADITYA MISHRA\Downloads\income-protection-react\launch-app.vbs"""
$Shortcut.WorkingDirectory = "c:\Users\ADITYA MISHRA\Downloads\income-protection-react"
$Shortcut.Description = "Launch Income Protection & Micro-Insurance Platform"
$Shortcut.Save()
Write-Output "Shortcut created successfully on Desktop!"

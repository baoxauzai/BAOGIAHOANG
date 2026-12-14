@echo off
chcp 65001 >nul
set JAVA_HOME=C:\Program Files\Apache NetBeans\jdk
set PATH=%JAVA_HOME%\bin;%PATH%
if not exist target\classes mkdir target\classes
dir /s /B src\main\java\*.java > sources_main.txt
javac -encoding UTF-8 -d target\classes @sources_main.txt
del sources_main.txt
echo Starting GMAK Gaming Gear Server on http://localhost:8080 ...
java -cp target\classes com.gmak.GmakWebServer 8080

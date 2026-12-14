@echo off
chcp 65001 >nul
set JAVA_HOME=C:\Program Files\Apache NetBeans\jdk
set PATH=%JAVA_HOME%\bin;%PATH%
if not exist target\classes mkdir target\classes
if not exist target\test-classes mkdir target\test-classes
dir /s /B src\main\java\*.java > sources_main.txt
javac -encoding UTF-8 -d target\classes @sources_main.txt
del sources_main.txt
dir /s /B src\test\java\*.java > sources_test.txt
javac -encoding UTF-8 -cp "target\classes;lib\junit-4.13.2.jar;lib\hamcrest-core-1.3.jar" -d target\test-classes @sources_test.txt
del sources_test.txt
java -cp "target\classes;target\test-classes;lib\junit-4.13.2.jar;lib\hamcrest-core-1.3.jar" org.junit.runner.JUnitCore com.gmak.controller.GmakTestSuite

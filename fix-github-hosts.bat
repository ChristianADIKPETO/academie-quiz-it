@echo off
REM Corrige l'acces a github.com : l'IP renvoyee par le DNS local (140.82.121.4)
REM ne repond plus ; on force une adresse GitHub fonctionnelle.
set "HOSTS=%SystemRoot%\System32\drivers\etc\hosts"
set "MARK=# academie-quiz-it"

findstr /C:"%MARK%" "%HOSTS%" >nul 2>&1
if %errorlevel%==0 (
  echo [OK] Deja configure dans le fichier hosts.
) else (
  echo.>>"%HOSTS%"
  echo %MARK%>>"%HOSTS%"
  echo 140.82.112.3 github.com>>"%HOSTS%"
  echo [OK] Entree ajoutee : github.com -^> 140.82.112.3
)

ipconfig /flushdns >nul 2>&1
echo.
echo Test de connexion a github.com ...
curl.exe -4 -sS -o nul -w "HTTP %%{http_code} en %%{time_total}s" --max-time 20 https://github.com
echo.
echo.
pause

@echo off
set "PATH=C:\Program Files\nodejs;%PATH%"
rem Avast intercepts HTTPS on this machine; trust its CA (and the Windows
rem system store) so Node's fetch can reach external APIs.
set "NODE_USE_SYSTEM_CA=1"
if exist "C:\ProgramData\Avast Software\Avast\wscert.pem" set "NODE_EXTRA_CA_CERTS=C:\ProgramData\Avast Software\Avast\wscert.pem"
cd /d "C:\Users\jonat\Downloads\singapore-travel-concierge"
call npm run dev

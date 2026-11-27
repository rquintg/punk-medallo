# Plantillas de correo — Supabase Auth

Estas son las plantillas canonicas de Punk Medallo. Se aplican en
**Supabase Dashboard → Authentication → Email Templates** o via Management API.

## Mapa con Supabase

| Archivo | Campo de Supabase | Asunto |
|---|---|---|
| `confirmation.html` | Confirm signup | `Confirma tu correo electronico` |
| `recovery.html` | Reset password | `Restablece tu contrasena` |
| `email-change.html` | Change email address | `Confirma tu nuevo correo electronico` |
| `invite.html` | Invite user | `Te invitaron a Punk Medallo` |
| `magic-link.html` | Magic link | `Tu enlace de acceso a Punk Medallo` |
| `reauthentication.html` | Reauthentication | `{{ .Token }} es tu codigo de verificacion` |
| `password-changed.html` | Password changed notification | `Tu contrasena cambio` |
| `email-changed.html` | Email changed notification | `Tu correo electronico cambio` |
| `phone-changed.html` | Phone changed notification | `Tu telefono cambio` |
| `mfa-enrolled.html` | MFA factor enrolled notification | `Se agrego un metodo de verificacion` |
| `mfa-unenrolled.html` | MFA factor unenrolled notification | `Se removio un metodo de verificacion` |
| `identity-linked.html` | Identity linked notification | `Se vinculo un nuevo metodo de acceso` |
| `identity-unlinked.html` | Identity unlinked notification | `Se removio un metodo de acceso` |

## Variables

- `{{ .ConfirmationURL }}`: confirmacion, cambio de correo, invitacion, magic link.
- `{{ .Token }}`: codigo OTP de confirmacion y reautenticacion.
- `{{ .TokenHash }}`: recuperacion en `/auth/confirm`.
- `{{ .NewEmail }}`: correo nuevo.
- `{{ .OldEmail }}` y `{{ .Email }}`: aviso de correo cambiado.
- `{{ .OldPhone }}` y `{{ .Phone }}`: aviso de telefono cambiado.
- `{{ .FactorType }}`: aviso de MFA.
- `{{ .Provider }}`: aviso de metodo de acceso.

## Reglas

- Copy en espanol neutro, sin acentos y sin voseo.
- No usar `localhost`; los enlaces deben apuntar a `https://punkmedallo.com`.
- No enviar correos de prueba sin autorizacion.
- Mantener los enlaces de recuperacion en `/auth/confirm?token_hash=...`.
- El sitio usa Resend por SMTP; no cambiar SMTP, Site URL ni Redirect URLs al
  actualizar solo las plantillas.

## Aplicacion

Las plantillas se actualizaron tambien en Supabase Auth. Si se vuelven a pegar
manualmente, usar el mismo nombre y asunto de la tabla.

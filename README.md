# Blou Frontend — Multi-Domain Workspaces

Frontend aplikacji **Blou** podzielony na osobne domeny (npm workspaces):

| Folder | Pakiet | Port lokalny | Docelowa domena | Rola i zakres widoczności |
| --- | --- | --- | --- | --- |
| `landing/` | `@blou/landing` | `5173` | `blou.pl` | Strona główna, sekcje ofertowe, logowanie klienta/kuriera oraz rejestracja klienta |
| `webapp/` | `@blou/webapp` | `5174` | `app.blou.pl` | Aplikacja klienta: menu, koszyk, własne zamówienia i profil (najbardziej ograniczony dostęp) |
| `partners/` | `@blou/partners` | `5175` | `partners.blou.pl` | Prośba o dostęp partnera (weryfikacja umowy przez adminów) + panel restauracji z menu bocznym |
| `driver/` | `@blou/driver` | `5176` | `driver.blou.pl` | Panel kuriera kampusowego: odbiór z lokalu i dostawa pod akademiki/wydziały |
| `admin/` | `@blou/admin` | `5177` | `admin.blou.pl` | Panel administratora: statystyki sprzedaży, przychody, aktywni klienci/partnerzy, zadania, wiadomości, aktualizacje (rejestracja + auto-wylogowanie po 15 min) |

## Uruchomienie lokalne

```bash
npm install
npm run dev:landing
npm run dev:webapp
npm run dev:partners
npm run dev:driver
npm run dev:admin
```

## Weryfikacja

```bash
npm run typecheck
npm run lint
npm run build
```

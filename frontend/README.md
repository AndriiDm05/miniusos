# MiniUSOS - system obsługi akademickiej

## 1. Opis projektu

MiniUSOS to aplikacja internetowa wspomagająca obsługę procesu dydaktycznego na uczelni. System umożliwia studentom dostęp do informacji dotyczących przedmiotów, ocen i egzaminów, natomiast wykładowcom pozwala zarządzać przedmiotami, przypisywać studentów oraz wystawiać oceny.

Projekt został zrealizowany w ramach zajęć projektowych przedmiotu Inżynieria Internetu.

Głównym celem projektu było stworzenie kompletnej aplikacji internetowej wykorzystującej architekturę klient–serwer, REST API oraz relacyjną bazę danych.

## 2. Funkcjonalności

### Funkcjonalności ogólne

- Rejestracja użytkowników.
- Logowanie i wylogowanie.
- Uwierzytelnianie i autoryzacja użytkowników.
- Obsługa dwóch ról: student i wykładowca.
- Walidacja danych po stronie klienta i serwera.
- Responsywny interfejs użytkownika.
- Obsługa trzech języków interfejsu: polskiego, angielskiego i ukraińskiego.
- Obsługa błędów oraz komunikatów systemowych.

### Panel studenta

- Dashboard z podsumowaniem informacji akademickich.
- Wyświetlanie listy przedmiotów.
- Przeglądanie ocen.
- Wyświetlanie terminów egzaminów i zaliczeń.
- Podgląd średniej ocen oraz punktów ECTS.
- Filtrowanie danych według semestru.
- Wyświetlanie statusu zaliczenia przedmiotów.

### Panel wykładowcy

- Dashboard z podsumowaniem prowadzonych przedmiotów.
- Tworzenie, wyświetlanie, edycja i usuwanie przedmiotów.
- Wyświetlanie listy przypisanych studentów.
- Wyszukiwanie i przypisywanie studentów do przedmiotów.
- Usuwanie przypisań studentów.
- Dodawanie, edycja i usuwanie ocen.
- Obsługa pierwszego i drugiego terminu zaliczenia.
- Filtrowanie i wyszukiwanie danych akademickich.

## 3. Wykorzystane technologie

| Warstwa                   | Technologie                     |
| ------------------------- | ------------------------------- |
| Frontend                  | React, TypeScript, HTML5, CSS3  |
| Backend                   | Node.js, Express.js, TypeScript |
| Baza danych               | PostgreSQL, SQL                 |
| Komunikacja               | REST API, HTTP, JSON, Fetch API |
| Routing                   | React Router                    |
| Uwierzytelnianie          | JSON Web Token (JWT)            |
| Walidacja                 | Zod                             |
| Haszowanie haseł          | bcrypt                          |
| Wielojęzyczność           | i18next, react-i18next          |
| Ikony                     | Lucide React                    |
| Narzędzia programistyczne | Vite, npm, Git                  |
| Projektowanie interfejsu  | Figma                           |
| Zarządzanie bazą danych   | pgAdmin 4                       |
| Testowanie                | Node.js Test Runner, PowerShell |

## 4. Architektura aplikacji

Aplikacja wykorzystuje architekturę trójwarstwową:

1. **Warstwa prezentacji (frontend)** - odpowiada za interfejs użytkownika, obsługę formularzy, prezentację danych i komunikację z backendem.
2. **Warstwa logiki biznesowej (backend)** - odpowiada za przetwarzanie żądań HTTP, uwierzytelnianie, autoryzację, walidację danych oraz realizację logiki biznesowej.
3. **Warstwa danych (PostgreSQL)** - odpowiada za przechowywanie danych użytkowników, przedmiotów, ocen, egzaminów oraz pozostałych informacji akademickich.

Frontend komunikuje się z backendem za pomocą REST API. Dane przesyłane są w formacie JSON. Backend wykorzystuje bibliotekę `pg` do komunikacji z bazą danych PostgreSQL.

## 5. Struktura projektu

```text
MiniUSOS/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   └── academic/
│   │   │       ├── controllers/
│   │   │       └── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── server.ts
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

Backend został podzielony na moduł uwierzytelniania oraz moduł akademicki. W module akademickim zastosowano podział na routing, kontrolery, serwisy, schematy walidacji i zapytania SQL.

## 6. Baza danych

System wykorzystuje relacyjną bazę danych PostgreSQL składającą się z 12 tabel:

| Tabela              | Przeznaczenie                                      |
| ------------------- | -------------------------------------------------- |
| `users`             | Konta użytkowników                                 |
| `students`          | Profile studentów                                  |
| `lecturers`         | Profile wykładowców                                |
| `student_registry`  | Rejestr studentów uprawnionych do rejestracji      |
| `lecturer_registry` | Rejestr wykładowców uprawnionych do rejestracji    |
| `semesters`         | Semestry akademickie                               |
| `courses`           | Przedmioty                                         |
| `course_offerings`  | Przedmioty realizowane w poszczególnych semestrach |
| `course_lecturers`  | Przypisania wykładowców do przedmiotów             |
| `enrollments`       | Przypisania studentów do przedmiotów               |
| `grades`            | Oceny studentów                                    |
| `exams`             | Terminy egzaminów i zaliczeń                       |

Integralność danych zapewniają klucze główne, klucze obce, ograniczenia unikalności, ograniczenia CHECK oraz transakcje bazodanowe.

## 7. Instalacja i uruchomienie

### Wymagania środowiskowe

- Node.js (zalecana wersja 24 LTS).
- npm.
- PostgreSQL.
- pgAdmin 4 lub inne narzędzie do obsługi PostgreSQL.
- Przeglądarka internetowa.

### 7.1. Konfiguracja bazy danych

Utwórz bazę danych PostgreSQL o nazwie `miniusos_db`.

W utworzonej bazie wykonaj kolejno skrypty SQL projektu, zgodnie z ich numeracją od `001` do `013`.

Skrypty odpowiadają za utworzenie struktury bazy danych, rejestrów uczelnianych oraz przykładowych danych akademickich.

Przykładowe konta studentów i wykładowców należy utworzyć poprzez formularz rejestracji, wykorzystując dane znajdujące się w odpowiednich rejestrach uczelnianych.

Skrypt `013` uzupełnia dane akademickie i powinien zostać wykonany po utworzeniu kont wymaganych do przygotowania danych demonstracyjnych.

### 7.2. Konfiguracja backendu

Przejdź do katalogu backendu:

```bash
cd backend
npm install
```

Utwórz plik `.env` w katalogu `backend`:

```env
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5433/miniusos_db
JWT_SECRET=YOUR_SECRET_AT_LEAST_32_CHARACTERS
```

Uzupełnij dane dostępowe do PostgreSQL zgodnie z konfiguracją lokalnego środowiska. Sekret JWT musi zawierać co najmniej 32 znaki.

Uruchom backend:

```bash
npm run dev
```

Backend będzie dostępny pod adresem:

```text
http://localhost:3000
```

Poprawność działania serwera oraz połączenia z bazą danych można sprawdzić za pomocą endpointów:

```text
GET /api/health
GET /api/health/db
```

### 7.3. Konfiguracja frontendu

W osobnym terminalu przejdź do katalogu frontendu:

```bash
cd frontend
npm install
```

Utwórz plik `.env` w katalogu `frontend`:

```env
VITE_API_URL=http://localhost:3000
```

Uruchom frontend:

```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem:

```text
http://localhost:5173
```

### 7.4. Kompilacja projektu

Kompilację backendu oraz frontendu można wykonać za pomocą polecenia:

```bash
npm run build
```

Polecenie należy uruchomić osobno w katalogu `backend` i `frontend`.

## 8. REST API

API zostało podzielone na trzy główne obszary: uwierzytelnianie, obsługę danych akademickich oraz sprawdzanie dostępności usług.

### Uwierzytelnianie

| Metoda | Endpoint             | Opis                                     |
| ------ | -------------------- | ---------------------------------------- |
| POST   | `/api/auth/register` | Rejestracja użytkownika                  |
| POST   | `/api/auth/login`    | Logowanie użytkownika                    |
| POST   | `/api/auth/logout`   | Wylogowanie użytkownika                  |
| GET    | `/api/auth/me`       | Pobranie danych zalogowanego użytkownika |

### Moduł akademicki

Poniższe endpointy wykorzystują prefiks `/api/academic`.

| Metoda | Endpoint                                          | Opis                              |
| ------ | ------------------------------------------------- | --------------------------------- |
| GET    | `/semesters`                                      | Pobranie semestrów                |
| GET    | `/student/profile`                                | Profil studenta                   |
| GET    | `/student/courses`                                | Przedmioty studenta               |
| GET    | `/student/grades`                                 | Oceny studenta                    |
| GET    | `/student/exams`                                  | Egzaminy studenta                 |
| GET    | `/lecturer/profile`                               | Profil wykładowcy                 |
| GET    | `/lecturer/courses`                               | Przedmioty wykładowcy             |
| GET    | `/lecturer/students`                              | Lista studentów                   |
| POST   | `/lecturer/courses`                               | Utworzenie przedmiotu             |
| PATCH  | `/lecturer/courses/:id`                           | Edycja przedmiotu                 |
| DELETE | `/lecturer/courses/:id`                           | Usunięcie przedmiotu              |
| GET    | `/lecturer/courses/:id/available-students`        | Wyszukiwanie dostępnych studentów |
| POST   | `/lecturer/courses/:id/enrollments`               | Przypisanie studenta              |
| DELETE | `/lecturer/courses/:id/enrollments/:enrollmentId` | Usunięcie przypisania             |
| GET    | `/grades`                                         | Pobranie ocen                     |
| GET    | `/grades/:id`                                     | Pobranie pojedynczej oceny        |
| POST   | `/grades`                                         | Dodanie oceny                     |
| PATCH  | `/grades/:id`                                     | Edycja oceny                      |
| DELETE | `/grades/:id`                                     | Usunięcie oceny                   |

## 9. Bezpieczeństwo

W aplikacji zastosowano następujące mechanizmy bezpieczeństwa:

- Haszowanie haseł za pomocą bcrypt.
- Uwierzytelnianie za pomocą tokenów JWT.
- Przechowywanie tokenów w ciasteczkach HttpOnly.
- Ograniczony czas ważności tokenu.
- Kontrolę dostępu na podstawie ról użytkowników.
- Weryfikację uprawnień do zasobów akademickich.
- Walidację danych wejściowych za pomocą biblioteki Zod.
- Parametryzowane zapytania SQL.
- Ograniczenie liczby nieudanych prób logowania.
- Konfigurację CORS.
- Mechanizm ochrony przed atakami CSRF.
- Wykorzystanie zmiennych środowiskowych do przechowywania danych konfiguracyjnych.

Pliki `.env` zawierające dane dostępowe i sekrety nie powinny być umieszczane w repozytorium Git.

## 10. Testowanie aplikacji

W ramach projektu przeprowadzono testy automatyczne oraz manualne.

### Testy automatyczne

Testy obejmują między innymi walidację danych modułu akademickiego, w tym:

- Poprawność identyfikatorów UUID.
- Walidację wartości ocen.
- Walidację danych podczas tworzenia i edycji ocen.
- Walidację danych przedmiotów.
- Walidację przypisań studentów.
- Walidację parametrów wyszukiwania.

Uruchomienie testów modułu akademickiego:

```bash
cd backend
npm run test:academic
```

Wyniki testów:

| Parametr                        | Wynik |
| ------------------------------- | ----: |
| Liczba testów                   |    38 |
| Testy zakończone powodzeniem    |    38 |
| Testy zakończone niepowodzeniem |     0 |
| Testy pominięte                 |     0 |

### Testy manualne

Testy manualne obejmowały:

- Rejestrację, logowanie i wylogowanie użytkowników.
- Weryfikację uprawnień użytkowników.
- Walidację poprawnych i błędnych danych.
- Komunikację frontendu z backendem.
- Operacje CRUD dotyczące przedmiotów i ocen.
- Przypisywanie i usuwanie przypisań studentów.
- Wyświetlanie danych akademickich.
- Obsługę błędów REST API.
- Działanie interfejsu użytkownika.

Przeprowadzone testy pozwoliły zweryfikować działanie najważniejszych funkcjonalności aplikacji.

## 11. Wielojęzyczność

Interfejs aplikacji obsługuje trzy języki:

- Polski (PL) - język domyślny.
- Angielski (EN).
- Ukraiński (UA).

Tłumaczenia interfejsu zostały zaimplementowane za pomocą biblioteki i18next. Dane akademickie przechowywane w bazie danych, takie jak nazwy i opisy przedmiotów, wyświetlane są w języku, w którym zostały wprowadzone do systemu.

## 12. Autor

**Andrii-Dmytro Kilnytskyi**

Przedmiot: Inżynieria Internetu

Kierunek: ETI

Rok akademicki: 2026/2027

## 13. Przeznaczenie projektu

Aplikacja została przygotowana w celach edukacyjnych jako projekt zaliczeniowy. Stanowi uproszczony system obsługi akademickiej i nie jest oficjalnym systemem USOS wykorzystywanym przez uczelnie.

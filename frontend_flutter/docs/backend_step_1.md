# Povezivanje s backendom, korak 1

Dart je programski jezik. Flutter je framework koji koristimo za izradu sučelja
u Dartu. Mrežni kod u `lib/core/network` običan je Dart kod: ne koristi widgete,
`BuildContext` ni `setState`. Tako ga možemo koristiti i u aplikaciji i u malom
terminalskom programu koji provjerava vezu.

## Pokreni prvu provjeru

U terminalu otvori `frontend_flutter` i pokreni:

```powershell
flutter pub get
dart run tool/check_backend.dart
```

Zadana adresa je `http://localhost:5001/api`, odnosno backend iz Docker
konfiguracije ovog repozitorija. Backend i baza moraju biti pokrenuti. Ovaj alat
ih ne pokreće i ne mijenja podatke. Ako backend nije pokrenut, iz roota repozitorija
možeš koristiti postojeći `npm run docker:up:detached` prema glavnom README-u.

Očekivani ispis nakon uspješne provjere:

```text
Provjera: http://localhost:5001/api/health
Backend i baza su dostupni.
Database connection successful
Vrijeme baze: ...
```

Ruta `/api/health` izvršava `SELECT NOW()` u PostgreSQL-u. HTTP 200 zato potvrđuje
i dostupnost API-ja i uspješan upit bazi, a ne samo da neki server odgovara.
Alat pri grešci završava izlaznim kodom 1; pri uspjehu kodom 0.

Za backend pokrenut zasebno na portu 5000:

```powershell
dart run --define=API_BASE_URL=http://localhost:5000/api tool/check_backend.dart
```

## 1. Paket `http` i importi

`pubspec.yaml` navodi pakete o kojima projekt ovisi. Dodali smo `http` naredbom
`flutter pub add http`. `pubspec.lock` bilježi točno odabrane verzije kako bi svi
koristili iste ovisnosti. Obje datoteke spremamo u Git za ovu aplikaciju.

`import` uključuje kod iz druge biblioteke:

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;
```

`dart:` označava biblioteku iz Dart SDK-a, `package:` biblioteku iz paketa, a
`'api_exception.dart'` relativni import iz našeg koda. `as http` je prefiks:
pišemo `http.Client` i jasno vidimo odakle klasa dolazi.

## 2. Konfiguracija (`api_config.dart`)

Osnovni URL zajednički je početak adrese: `http://localhost:5001/api`.
Relativna putanja `health` daje punu adresu `http://localhost:5001/api/health`.

`String.fromEnvironment` čita vrijednost zadanu Dart/Flutter alatu pri pokretanju
ili izgradnji. Ne čita backendov `.env` ni obične varijable operacijskog sustava.
Ako vrijednost nije zadana, koristi `defaultValue`.

`class ApiConfig` grupira konfiguraciju. `static` znači da članu pristupamo preko
klase (`ApiConfig.baseUrl`), bez stvaranja objekta. `const` označava konstantu čija
se vrijednost određuje pri prevođenju programa. `--dart-define` nije spremište tajni:
vrijednost postaje dio izgrađene aplikacije. Ovdje spremamo samo javnu adresu API-ja.

## 3. Klijent (`api_client.dart`)

Klasa je opis objekta: koje podatke ima i koje operacije podržava. Konstruktor
`ApiClient(...)` stvara objekt i prima URL, `http.Client` i opcionalni timeout.

- `{ ... }` u parametrima konstruktora označava imenovane parametre.
- `required` znači da argument moramo predati, npr. `client: http.Client()`.
- `Duration` predstavlja trajanje; zadano čekamo najviše 10 sekundi.
- `this._client` izravno inicijalizira istoimeno polje. U Dartu 3.12 koji ovaj
  projekt koristi privatni imenovani parametar izvana ima javno ime: pri pozivu
  pišemo `client:`, kao što postojeći `AuthController` prima `repository:`.
- `: _baseUri = ...` je lista inicijalizacije polja, prije tijela konstruktora.
- `final` znači da polju nakon inicijalizacije ne možemo dodijeliti drugu vrijednost.
  To samo po sebi ne čini objekt nepromjenjivim: `http.Client` i dalje ima metode.
- Ime koje počinje s `_` privatno je unutar Dart biblioteke. Ovdje je to datoteka.
- `Uri` predstavlja strukturiranu adresu. Završni `/` u osnovnom URL-u čuva prefiks
  `/api/` pri spajanju s `health`. Putanju predajemo bez početnog `/`.

`http.Client` predajemo konstruktoru umjesto da ga klasa sama stvara. To se zove
dependency injection: objekt dobije suradnika koji mu treba. U pravom programu
to je mrežni klijent, u testovima `MockClient`, bez pravog servera.

### `Future`, `async` i `await`

```dart
Future<Object?> get(String path) async {
  // ...
}
```

`Future<T>` predstavlja budući rezultat tipa `T` ili grešku. `async` omogućuje
uporabu `await` i metoda vraća `Future`. `await` čeka završetak operacije i zatim
nastavlja ovu funkciju. Tijekom mrežnog čekanja ne blokira Flutterovo sučelje.

`Object?` ovdje znači da dekodirani JSON može biti različitog tipa ili `null`.
JSON može sadržavati objekt, listu, tekst, broj, logičku vrijednost ili null.
Znakovi `<...>` u `Future<Object?>` označavaju generički tip: opisuju što Future daje.

Klijent šalje HTTP `GET` (dohvat podataka) s headerom
`Accept: application/json` (tražimo JSON). Statusi 200–299 označavaju uspjeh;
ostale pretvaramo u `ApiException`. Primjerice 401 znači da zahtjev nema valjanu
autentifikaciju, 404 da resurs nije pronađen, a 500 grešku na serveru.

`response.bodyBytes` su primljeni bajtovi. `utf8.decode` pretvara ih u tekst,
uključujući hrvatske znakove. `jsonDecode` pretvara JSON tekst u Dart vrijednosti.
`Map<String, dynamic>` predstavlja JSON objekt s tekstualnim ključevima i
vrijednostima različitih tipova. `dynamic` dopušta operacije bez statičke provjere
tipa, zato na granici s backendom provjeravamo očekivane vrijednosti.

### Greške i resursi

`throw` prekida normalni tok i prijavljuje grešku. `try` okružuje operaciju koja
može pogriješiti, a `on TimeoutException` i `on http.ClientException` obrađuju
određene vrste grešaka. Neispravan JSON prijavljujemo zasebno.

`ApiException` je naša klasa koja `implements Exception`. Ima poruku i opcionalni
HTTP status. `int?` dopušta null: ako nema mrežne veze, nije stigao HTTP odgovor,
pa ni HTTP status. `@override` govori da mijenjamo ponašanje postojeće metode;
`toString()` vraća tekstualni prikaz greške. `=> izraz` je skraćeni zapis funkcije
koja vraća jedan izraz.

Timeout ograničava koliko dugo čekamo rezultat. Sam `Future.timeout` ne jamči
prekid izvornog mrežnog zahtjeva. `close()` oslobađa resurse klijenta; poziva ga
vlasnik klijenta kad završi s korištenjem, a ne nakon svakog poziva dijeljenog klijenta.

## 4. Tipizirani odgovor (`backend_health.dart`)

Klijent zna slati zahtjeve, ali ne zna koja polja health odgovor treba imati.
`BackendHealth` pretvara odgovor u objekt s poljima `message` i `currentTime`.
To znači da ostatak koda može koristiti `health.currentTime` kao `DateTime`.

`factory BackendHealth.fromJson(...)` je imenovani factory konstruktor:
provjerava podatke i vraća objekt. `is! String` provjerava da vrijednost nije
tekst, a `DateTime.tryParse` vraća datum ili null ako tekst nije valjan datum.
Nakon provjere tipova Dart zna da su te varijable tekstovi (type promotion).

`checkBackendHealth` povezuje opći klijent s ovim konkretnim modelom.

## 5. Terminalski alat (`tool/check_backend.dart`)

`main()` je ulazna točka programa. Ovdje je asinkrona jer čeka mrežni odgovor.
`Future<void>` znači da će operacija završiti kasnije bez povratnog podatka.

`try / on ApiException catch (error) / finally` znači: pokušaj provjeru, obradi
poznatu grešku i na kraju uvijek zatvori klijent. `catch (error)` daje nam objekt
greške. `stdout` služi za normalni ispis, `stderr` za greške.

`dart:io` koristimo samo za ovaj terminalski alat. Zajednički klijent ne koristi
`dart:io`, kako bi se poslije mogao koristiti i u Flutter web aplikaciji.

Tok poziva: `main → checkBackendHealth → ApiClient.get → backend → baza`.
Odgovor se vraća obrnutim putem, a JSON pretvaramo u `BackendHealth`.

## Adrese kada klijent spojimo s Flutter ekranom

Terminalski alat radi na računalu. Njegov `localhost` označava ovo računalo.
Kod mobilne aplikacije adresa ovisi o tome gdje se aplikacija izvršava:

| Gdje se izvršava klijent | URL za backend iz Dockera |
| --- | --- |
| Terminal, Windows aplikacija ili web na ovom računalu | `http://localhost:5001/api` |
| Standardni Android emulator | `http://10.0.2.2:5001/api` |
| Fizički mobitel | `http://<LAN-IP-računala>:5001/api` |

Emulatorov `localhost` je emulator, a mobitelov `localhost` je mobitel. Za fizički
mobitel treba ista dostupna mreža i pristup portu kroz firewall računala.

Primjer konfiguracije Flutter aplikacije za Android emulator, za sljedeći korak:

```powershell
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5001/api
```

Promjena `--dart-define` traži ponovno pokretanje aplikacije; hot reload nije dovoljan.
Trenutni Flutter ekrani još koriste mock podatke. Ovaj korak provjerava vezu kroz
terminalski alat; klijent ćemo povezati s ekranima u sljedećem koraku.

Androidu je dodana dozvola za internet. Lokalni HTTP dopušten je samo u debug
manifestu; za produkciju koristimo HTTPS. Za macOS dodana je dozvola za odlazne
mrežne veze. Mobilna i macOS provjera još nisu izvedene. Za lokalni HTTP na Apple
platformama treba provjeriti i ATS postavke; ovdje nismo dodavali globalne iznimke.
Web također provodi CORS pravila; backend već koristi `cors()`.
HTTPS web stranica ne bi trebala pozivati HTTP API zbog mixed-content ograničenja.

## Provjere koda

```powershell
flutter analyze
flutter test
```

Testovi koriste `MockClient`: simuliraju server, ne ovise o bazi i ne mijenjaju je.
Provjeravaju spajanje URL-a, stvarni oblik health ugovora, UTF-8, HTTP i mrežne
greške, timeout te neispravne odgovore. Prava lokalna veza provjerava se posebno
terminalskim alatom.

Službeni izvori za učenje:

- [Flutter: dohvat podataka](https://docs.flutter.dev/cookbook/networking/fetch-data)
- [Paket http](https://pub.dev/packages/http)
- [Dart: async i await](https://dart.dev/libraries/async/async-await)

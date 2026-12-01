import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'api_exception.dart';

/// Zajedničko mjesto za HTTP pozive. Ne poznaje widgete ni modele staza.
class ApiClient {
  ApiClient({
    required String baseUrl,
    required this._client,
    this._timeout = const Duration(seconds: 10),
  }) : _baseUri = Uri.parse('${baseUrl.replaceFirst(RegExp(r'/+$'), '')}/') {
    if (!_baseUri.hasAuthority ||
        !['http', 'https'].contains(_baseUri.scheme) ||
        _baseUri.hasQuery ||
        _baseUri.hasFragment) {
      throw ArgumentError.value(baseUrl, 'baseUrl', 'Expected an HTTP API URL');
    }
  }

  // Podvlaka čini član privatnim unutar Dart biblioteke (ovdje: datoteke).
  final Uri _baseUri;
  final http.Client _client;
  final Duration _timeout;

  /// Koristi relativnu putanju, npr. 'health' ili 'trails', bez početnog /.
  Future<Object?> get(String path) async {
    final uri = _baseUri.resolve(path);

    try {
      // await čeka rezultat bez blokiranja glavnog izvršavanja programa.
      final response = await _client
          .get(uri, headers: {'Accept': 'application/json'})
          .timeout(_timeout);

      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw ApiException(
          _errorMessage(response),
          statusCode: response.statusCode,
        );
      }

      // JSON može biti objekt, lista, broj, tekst, bool ili null.
      return jsonDecode(utf8.decode(response.bodyBytes));
    } on TimeoutException {
      throw const ApiException('Zahtjev je predugo trajao. Pokušaj ponovno.');
    } on http.ClientException {
      throw const ApiException(
        'Nije moguće pristupiti backendu. Provjeri adresu i mrežnu vezu.',
      );
    } on FormatException {
      throw const ApiException('Backend nije vratio ispravan JSON odgovor.');
    }
  }

  String _errorMessage(http.Response response) {
    // Greška može doći i kao HTML ili prazan odgovor (npr. od proxyja).
    try {
      final body = jsonDecode(utf8.decode(response.bodyBytes));
      if (body is Map<String, dynamic>) {
        final message = body['message'];
        if (message is String && message.isNotEmpty) {
          return message;
        }
      }
    } on FormatException {
      // Ako nema JSON poruke, zadržavamo koristan HTTP status.
    }
    return 'Zahtjev nije uspio (HTTP ${response.statusCode}).';
  }

  /// Vlasnik ovog klijenta poziva close kada završi s njegovim korištenjem.
  void close() => _client.close();
}

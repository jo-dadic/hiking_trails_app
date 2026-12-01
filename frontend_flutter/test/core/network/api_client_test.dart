import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:frontend_flutter/core/network/api_client.dart';
import 'package:frontend_flutter/core/network/api_exception.dart';
import 'package:frontend_flutter/core/network/backend_health.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

void main() {
  ApiClient createClient(
    MockClient client, {
    String baseUrl = 'http://localhost:5001/api',
    Duration timeout = const Duration(seconds: 10),
  }) {
    final api = ApiClient(baseUrl: baseUrl, client: client, timeout: timeout);
    addTearDown(api.close);
    return api;
  }

  for (final suffix in ['', '/']) {
    test('health čuva /api prefiks, URL završava s "$suffix"', () async {
      final api = createClient(
        MockClient((request) async {
          expect(request.method, 'GET');
          expect(request.url.toString(), 'http://localhost:5001/api/health');
          expect(request.headers['Accept'], 'application/json');
          return http.Response(
            jsonEncode({
              'message': 'Database connection successful',
              'currentTime': '2026-11-24T10:00:00.000Z',
            }),
            200,
          );
        }),
        baseUrl: 'http://localhost:5001/api$suffix',
      );

      final result = await checkBackendHealth(api);
      expect(result.message, 'Database connection successful');
      expect(result.currentTime, DateTime.utc(2026, 11, 24, 10));
    });
  }

  test('čita UTF-8 JSON podatke', () async {
    final api = createClient(
      MockClient(
        (_) async =>
            http.Response.bytes(utf8.encode('[{"name":"Šumska staza"}]'), 200),
      ),
    );
    expect(await api.get('trails'), [
      {'name': 'Šumska staza'},
    ]);
  });

  test('čuva status i poruku backend greške', () async {
    final api = createClient(
      MockClient(
        (_) async =>
            http.Response('{"message":"Database connection failed"}', 500),
      ),
    );
    await expectLater(
      api.get('health'),
      throwsA(
        isA<ApiException>()
            .having((e) => e.statusCode, 'statusCode', 500)
            .having((e) => e.message, 'message', 'Database connection failed'),
      ),
    );
  });

  test('HTML greška zadržava HTTP status', () async {
    final api = createClient(
      MockClient((_) async => http.Response('<html>Bad gateway</html>', 502)),
    );
    await expectLater(
      api.get('health'),
      throwsA(
        isA<ApiException>().having((e) => e.statusCode, 'statusCode', 502),
      ),
    );
  });

  test('neispravan JSON postaje razumljiva API greška', () async {
    final api = createClient(
      MockClient((_) async => http.Response('not JSON', 200)),
    );
    await expectLater(api.get('health'), throwsA(isA<ApiException>()));
  });

  test('nedostupan backend postaje mrežna greška bez HTTP statusa', () async {
    final api = createClient(
      MockClient((_) async => throw http.ClientException('Connection refused')),
    );
    await expectLater(
      api.get('health'),
      throwsA(
        isA<ApiException>()
            .having((e) => e.statusCode, 'statusCode', isNull)
            .having((e) => e.message, 'message', contains('mrežnu vezu')),
      ),
    );
  });

  test('ograničava vrijeme čekanja odgovora', () async {
    final api = createClient(
      MockClient((_) => Completer<http.Response>().future),
      timeout: const Duration(milliseconds: 10),
    );
    await expectLater(
      api.get('health'),
      throwsA(
        isA<ApiException>().having(
          (e) => e.message,
          'message',
          contains('predugo'),
        ),
      ),
    );
  });

  for (final body in [
    '[]',
    '{"message":"ok"}',
    '{"message":"ok","currentTime":"invalid"}',
  ]) {
    test('odbija neispravan health odgovor: $body', () async {
      final api = createClient(
        MockClient((_) async => http.Response(body, 200)),
      );
      await expectLater(checkBackendHealth(api), throwsA(isA<ApiException>()));
    });
  }
}

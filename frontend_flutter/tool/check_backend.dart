// dart:io koristimo samo u ovom terminalskom alatu, ne u Flutter web kodu.
import 'dart:io';

import 'package:frontend_flutter/core/network/api_client.dart';
import 'package:frontend_flutter/core/network/api_config.dart';
import 'package:frontend_flutter/core/network/api_exception.dart';
import 'package:frontend_flutter/core/network/backend_health.dart';
import 'package:http/http.dart' as http;

Future<void> main() async {
  final client = ApiClient(baseUrl: ApiConfig.baseUrl, client: http.Client());

  stdout.writeln('Provjera: ${ApiConfig.baseUrl}/health');
  try {
    final health = await checkBackendHealth(client);
    stdout.writeln('Backend i baza su dostupni.');
    stdout.writeln(health.message);
    stdout.writeln('Vrijeme baze: ${health.currentTime.toIso8601String()}');
  } on ApiException catch (error) {
    stderr.writeln('Provjera nije uspjela: ${error.message}');
    if (error.statusCode != null) {
      stderr.writeln('HTTP status: ${error.statusCode}');
    }
    exitCode = 1;
  } finally {
    // finally se izvršava i nakon uspjeha i nakon greške.
    client.close();
  }
}

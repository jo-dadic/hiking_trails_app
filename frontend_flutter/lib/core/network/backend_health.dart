import 'api_client.dart';
import 'api_exception.dart';

/// Tipizirani odgovor postojećeg endpointa GET /api/health.
class BackendHealth {
  const BackendHealth({required this.message, required this.currentTime});

  final String message;
  final DateTime currentTime;

  // factory konstruktor pretvara vanjske podatke u naš Dart objekt.
  factory BackendHealth.fromJson(Map<String, dynamic> json) {
    final message = json['message'];
    final currentTime = json['currentTime'];
    if (message is! String || currentTime is! String) {
      throw const ApiException('Health odgovor nema očekivana polja.');
    }

    final parsedTime = DateTime.tryParse(currentTime);
    if (parsedTime == null) {
      throw const ApiException('Health odgovor nema ispravan datum.');
    }

    return BackendHealth(message: message, currentTime: parsedTime);
  }
}

Future<BackendHealth> checkBackendHealth(ApiClient client) async {
  final json = await client.get('health');
  if (json is! Map<String, dynamic>) {
    throw const ApiException('Health odgovor mora biti JSON objekt.');
  }
  return BackendHealth.fromJson(json);
}

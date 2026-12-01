/// Konfiguracija veze; URL uključuje zajednički prefiks /api.
class ApiConfig {
  // const: vrijednost se određuje pri pokretanju/izgradnji programa.
  // Ovo čita --dart-define, a ne backendovu .env datoteku.
  static const baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:5001/api',
  );
}

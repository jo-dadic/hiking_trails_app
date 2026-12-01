/// Očekivana greška pri komunikaciji s API-jem.
class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;

  // int? znači da vrijednost može biti null: mrežna greška nema HTTP status.
  final int? statusCode;

  @override
  String toString() => message;
}

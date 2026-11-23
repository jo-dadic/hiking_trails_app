class DifficultyLevel {
  const DifficultyLevel({
    required this.id,
    required this.code,
    required this.label,
  });

  final int id;
  final String code;
  final String label;

  factory DifficultyLevel.fromJson(Map<String, dynamic> json) =>
      DifficultyLevel(
        id: json['id'] as int,
        code: json['code'] as String,
        label: json['label'] as String,
      );
}

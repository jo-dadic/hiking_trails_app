class Trail {
  const Trail({
    required this.id,
    required this.name,
    required this.location,
    required this.distanceKm,
    required this.durationMinutes,
    required this.difficultyId,
    this.elevationGainMeters,
    this.author,
    this.createdAt,
  });

  final int id;
  final String name;
  final String location;
  final double distanceKm;
  final int durationMinutes;
  final int difficultyId;
  final int? elevationGainMeters;
  final String? author;
  final DateTime? createdAt;

  factory Trail.fromJson(Map<String, dynamic> json) => Trail(
    id: json['id'] as int,
    name: json['name'] as String,
    location: json['location'] as String,
    distanceKm: (json['distanceKm'] as num).toDouble(),
    durationMinutes: json['durationMinutes'] as int,
    difficultyId: json['difficultyId'] as int,
    elevationGainMeters: json['elevationGainMeters'] as int?,
    author: json['author'] as String?,
    createdAt: json['createdAt'] == null
        ? null
        : DateTime.parse(json['createdAt'] as String),
  );
}

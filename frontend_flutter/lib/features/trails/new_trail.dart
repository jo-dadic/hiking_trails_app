class NewTrail {
  const NewTrail({
    required this.name,
    required this.location,
    required this.difficultyId,
    required this.distanceKm,
    required this.durationMinutes,
    this.elevationGainMeters,
    this.description,
  });

  final String name;
  final String location;
  final int difficultyId;
  final double distanceKm;
  final int durationMinutes;
  final int? elevationGainMeters;
  final String? description;

  Map<String, dynamic> toJson() => {
    'name': name,
    'location': location,
    'difficultyId': difficultyId,
    'distanceKm': distanceKm,
    'durationMinutes': durationMinutes,
    'elevationGainMeters': elevationGainMeters,
    'description': description,
  };
}

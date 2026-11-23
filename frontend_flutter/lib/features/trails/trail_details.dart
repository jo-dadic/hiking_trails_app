import 'trail.dart';
import 'trail_comment.dart';

class TrailDetails extends Trail {
  const TrailDetails({
    required super.id,
    required super.name,
    required super.location,
    required super.distanceKm,
    required super.durationMinutes,
    required super.difficultyId,
    super.elevationGainMeters,
    super.author,
    super.createdAt,
    this.description,
    this.comments = const [],
  });

  final String? description;
  final List<TrailComment> comments;

  factory TrailDetails.fromJson(Map<String, dynamic> json) {
    final trail = Trail.fromJson(json);
    return TrailDetails(
      id: trail.id,
      name: trail.name,
      location: trail.location,
      distanceKm: trail.distanceKm,
      durationMinutes: trail.durationMinutes,
      difficultyId: trail.difficultyId,
      elevationGainMeters: trail.elevationGainMeters,
      author: trail.author,
      createdAt: trail.createdAt,
      description: json['description'] as String?,
      comments: (json['comments'] as List<dynamic>)
          .map(
            (comment) => TrailComment.fromJson(comment as Map<String, dynamic>),
          )
          .toList(),
    );
  }
}
